import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import Stripe from 'npm:stripe@14.11.0';
import {
    SUBSCRIPTION_PLANS,
    ORDER_DELIVERY_FEE,
    FREE_DELIVERY_THRESHOLD,
    toCents,
    roundMoney,
    subscriptionTotal,
    referralStatus
} from '../../shared/pricing.ts';

const notFoundAsNull = (e) => (e.status === 404 ? null : Promise.reject(e));
const lineItem = (name, description, amount, extra = {}) => ({
    price_data: {
        currency: 'aud',
        product_data: { name, description, ...(extra.images && { images: extra.images }) },
        unit_amount: toCents(amount),
        ...(extra.recurring && { recurring: extra.recurring })
    },
    quantity: extra.quantity || 1
});

// Prices the caller's own pending order from the Meal catalog and saves the result.
async function buildOrderLineItems(base44, user, orderId) {
    const db = base44.asServiceRole.entities;
    const order = await db.Order.get(orderId).catch(notFoundAsNull);
    if (!order || order.customer_email !== user.email) return { error: 'Order not found', status: 404 };
    if (order.payment_status !== 'pending' || order.status !== 'pending') {
        return { error: 'This order can no longer be paid for', status: 400 };
    }

    const requested = order.items || [];
    if (requested.length === 0 || requested.length > 50) return { error: 'Order has no valid items', status: 400 };

    const mealIds = [...new Set(requested.map((item) => item.meal_id))];
    const meals = await db.Meal.filter({ id: { $in: mealIds } });
    const mealsById = new Map(meals.map((meal) => [meal.id, meal]));

    const pricedItems = [];
    const lineItems = [];
    let subtotal = 0;
    for (const item of requested) {
        const meal = mealsById.get(item.meal_id);
        const quantity = Number(item.quantity);
        if (!meal || meal.is_available === false || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
            return { error: 'One or more meals in this order are unavailable', status: 400 };
        }
        subtotal += meal.price * quantity;
        pricedItems.push({ ...item, meal_name: meal.name, quantity, price_per_item: meal.price });
        const image = (meal.image_url || '').trim();
        lineItems.push(lineItem(meal.name, meal.description || meal.name, meal.price, {
            quantity,
            images: image.startsWith('https://') ? [image] : undefined
        }));
    }

    subtotal = roundMoney(subtotal);
    // Pickup from the Marrickville kitchen is always free.
    const isPickup = order.fulfilment_method === 'pickup';
    const deliveryFee = isPickup || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : ORDER_DELIVERY_FEE;
    // Meal prices already include GST, so no tax is added on top.
    if (deliveryFee > 0) lineItems.push(lineItem('Delivery Fee', 'Standard delivery', deliveryFee));

    await db.Order.update(order.id, {
        items: pricedItems,
        subtotal,
        delivery_fee: deliveryFee,
        tax: 0,
        total: roundMoney(subtotal + deliveryFee)
    });

    return { lineItems, metadata: { order_id: order.id } };
}

// Prices the caller's own pending subscription from the server plan list.
async function buildSubscriptionLineItems(base44, user, subscriptionId, draftId) {
    const db = base44.asServiceRole.entities;
    const subscription = await db.Subscription.get(subscriptionId).catch(notFoundAsNull);
    const draft = draftId ? await db.SubscriptionDraft.get(draftId).catch(notFoundAsNull) : null;
    if (!subscription || subscription.user_email !== user.email || !draft || draft.user_email !== user.email) {
        return { error: 'Subscription not found', status: 404 };
    }
    if (subscription.status !== 'pending') return { error: 'This subscription is already set up', status: 400 };

    const plan = SUBSCRIPTION_PLANS[draft.plan_id];
    if (!plan) return { error: 'Unknown subscription plan', status: 400 };

    const hasReferral = (await referralStatus(base44, user, draft.referral_code)) === 'valid';
    const amount = subscriptionTotal(plan, hasReferral);

    await db.Subscription.update(subscription.id, {
        plan_name: plan.name,
        plan_type: plan.frequency,
        meals_per_week: plan.mealsPerWeek,
        price_per_delivery: plan.price,
        discount_percentage: plan.savings,
        discount_code: hasReferral ? draft.referral_code : ''
    });

    const recurring = {
        interval: plan.frequency === 'monthly' ? 'month' : 'week',
        interval_count: plan.frequency === 'bi-weekly' ? 2 : 1
    };
    return {
        lineItems: [lineItem(`${plan.name} Subscription`, `${plan.mealsPerWeek} meals per ${plan.frequency}`, amount, { recurring })],
        metadata: { subscription_id: subscription.id, draft_id: draft.id }
    };
}

export default async function(req) {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

        const { mode, orderId, subscriptionId, draftId } = await req.json().catch(() => ({}));
        const isSubscription = mode === 'subscription';
        if (isSubscription ? !subscriptionId : !orderId) {
            return Response.json({ error: 'An order or subscription is required' }, { status: 400 });
        }

        const built = isSubscription
            ? await buildSubscriptionLineItems(base44, user, subscriptionId, draftId)
            : await buildOrderLineItems(base44, user, orderId);
        if (built.error) return Response.json({ error: built.error }, { status: built.status });

        const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY"));

        // Get or create Stripe customer
        let customerId = user.stripe_customer_id;
        if (!customerId) {
            const customer = await stripe.customers.create({
                email: user.email,
                name: user.full_name,
                metadata: { user_id: user.id, user_email: user.email }
            });
            customerId = customer.id;
            await base44.auth.updateMe({ stripe_customer_id: customerId });
        }

        const origin = new URL(req.url).origin;
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: built.lineItems,
            mode: isSubscription ? 'subscription' : 'payment',
            success_url: `${origin}/?page=paymentsuccess&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${origin}/?page=paymentcancel`,
            customer: customerId,
            client_reference_id: isSubscription ? subscriptionId : orderId,
            // Only server-set values: fulfilment trusts this metadata.
            metadata: {
                order_id: '',
                subscription_id: '',
                draft_id: '',
                ...built.metadata,
                user_id: user.id,
                user_email: user.email
            }
        });

        return Response.json({ sessionId: session.id, url: session.url });
    } catch (error) {
        console.error('Checkout error:', error.message, error.type, error.code);
        return Response.json({ error: 'Failed to create checkout session. Please try again.' }, { status: 500 });
    }
}