import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import Stripe from 'npm:stripe@14.11.0';

export default async function(req) {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

        const { sessionId } = await req.json().catch(() => ({}));
        if (!sessionId || typeof sessionId !== 'string') {
            return Response.json({ error: 'Session ID is required' }, { status: 400 });
        }

        const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY"));
        const session = await stripe.checkout.sessions.retrieve(sessionId).catch(() => null);

        // The session must have been created for this user (metadata is set server-side only).
        if (!session || session.metadata?.user_id !== user.id) {
            return Response.json({ error: 'Session not found' }, { status: 404 });
        }

        // Nothing is activated until Stripe confirms the payment.
        if (session.status !== 'complete' || session.payment_status !== 'paid') {
            return Response.json({ error: 'Payment has not been completed' }, { status: 409 });
        }

        const subscriptionId = session.metadata?.subscription_id;
        const draftId = session.metadata?.draft_id;
        const db = base44.asServiceRole.entities;

        if (subscriptionId && session.subscription) {
            const subscription = await db.Subscription.get(subscriptionId).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
            if (!subscription || subscription.user_email !== user.email) {
                return Response.json({ error: 'Subscription not found' }, { status: 404 });
            }

            const stripeSubscription = await stripe.subscriptions.retrieve(session.subscription);
            await db.Subscription.update(subscriptionId, {
                status: 'active',
                stripe_subscription_id: stripeSubscription.id,
                stripe_customer_id: session.customer,
                billing_info: {
                    ...subscription.billing_info,
                    payment_method: session.payment_method_types?.[0] || 'stripe',
                    last_payment_date: new Date(stripeSubscription.current_period_start * 1000).toISOString().split('T')[0],
                    next_billing_date: new Date(stripeSubscription.current_period_end * 1000).toISOString().split('T')[0],
                    billing_cycle_count: 1
                }
            });

            if (draftId) {
                await db.SubscriptionDraft.update(draftId, { status: 'completed' })
                    .catch((error) => console.error('Error updating draft:', error));
            }
        }

        return Response.json({
            success: true,
            session: { id: session.id, status: session.payment_status, subscription: session.subscription }
        });
    } catch (error) {
        console.error('Session verification error:', error);
        return Response.json({ error: 'Could not verify the payment' }, { status: 500 });
    }
}