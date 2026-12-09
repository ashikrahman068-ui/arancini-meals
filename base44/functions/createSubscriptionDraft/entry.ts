import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { SUBSCRIPTION_PLANS, referralStatus } from '../../shared/pricing.ts';

export default async function(req) {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

        const draftData = await req.json().catch(() => ({}));

        // Validate cutoff - Sunday 12:00 PM
        const now = new Date();
        const afterCutoff = now.getDay() === 0 && (now.getHours() > 12 || (now.getHours() === 12 && now.getMinutes() > 0));
        if (afterCutoff) {
            return Response.json({
                error: 'Subscriptions cannot be created after Sunday 12:00 PM. Please try again later this week.',
                cutoffExceeded: true
            }, { status: 403 });
        }

        // Plan details and prices come from the server plan list, never from the request.
        const plan = SUBSCRIPTION_PLANS[draftData.plan_id];
        if (!plan || !Array.isArray(draftData.selected_meals) || !draftData.delivery_address) {
            return Response.json({ error: 'Missing required fields' }, { status: 400 });
        }
        if (draftData.selected_meals.length !== plan.mealsPerWeek) {
            return Response.json({ error: `Please select exactly ${plan.mealsPerWeek} meals` }, { status: 400 });
        }

        const referralValid = (await referralStatus(base44, user, draftData.referral_code)) === 'valid';
        const referralCode = referralValid ? draftData.referral_code.trim().toUpperCase() : null;

        const draft = await base44.entities.SubscriptionDraft.create({
            user_email: user.email,
            plan_id: draftData.plan_id,
            plan_name: plan.name,
            plan_type: plan.frequency,
            meals_per_week: plan.mealsPerWeek,
            price_per_delivery: plan.price,
            selected_meals: draftData.selected_meals,
            dietary_preferences: draftData.dietary_preferences || [],
            delivery_schedule: draftData.delivery_schedule,
            delivery_address: draftData.delivery_address,
            payment_method: draftData.payment_method || 'card',
            ...(referralCode && { referral_code: referralCode }),
            status: 'pending'
        });

        let subscription;
        try {
            subscription = await base44.entities.Subscription.create({
                user_email: user.email,
                plan_type: plan.frequency,
                plan_name: plan.name,
                meals_per_week: plan.mealsPerWeek,
                price_per_delivery: plan.price,
                discount_percentage: plan.savings,
                status: 'pending',
                meal_preferences: {
                    selected_meals: draftData.selected_meals,
                    dietary_preferences: draftData.dietary_preferences || [],
                    excluded_ingredients: []
                },
                delivery_schedule: draftData.delivery_schedule,
                delivery_address: draftData.delivery_address,
                billing_info: {
                    payment_method: draftData.payment_method || 'card',
                    next_billing_date: draftData.next_billing_date,
                    billing_cycle_count: 0
                },
                start_date: new Date().toISOString().split('T')[0],
                discount_code: referralCode
            });
        } catch (subError) {
            // Clean up draft if subscription fails
            await base44.entities.SubscriptionDraft.delete(draft.id).catch(() => {});
            throw subError;
        }

        return Response.json({ draft, subscription });
    } catch (error) {
        console.error('Create draft error:', error);
        return Response.json({ error: 'Failed to create subscription. Please try again.' }, { status: 500 });
    }
}