// Server-side source of truth for prices. Never trust prices sent by the browser.

export const SUBSCRIPTION_PLANS = {
    'weekly-5': { name: 'Weekly Essentials', frequency: 'weekly', mealsPerWeek: 5, price: 59.99, deliveryFee: 10, savings: 10 },
    'weekly-10': { name: 'Weekly Premium', frequency: 'weekly', mealsPerWeek: 10, price: 109.99, deliveryFee: 10, savings: 15 },
    'bi-weekly-10': { name: 'Bi-Weekly Plan', frequency: 'bi-weekly', mealsPerWeek: 10, price: 99.99, deliveryFee: 10, savings: 12 },
    'monthly-20': { name: 'Monthly Bundle', frequency: 'monthly', mealsPerWeek: 20, price: 189.99, deliveryFee: 20, savings: 20 }
};

export const REFERRAL_DISCOUNT = 10;
export const ORDER_DELIVERY_FEE = 8.99;
export const FREE_DELIVERY_THRESHOLD = 50;
export const TAX_RATE = 0.1;

export const toCents = (amount) => Math.round(amount * 100);
export const roundMoney = (amount) => Math.round(amount * 100) / 100;

// Amount charged per billing cycle for a plan.
export function subscriptionTotal(plan, hasReferral) {
    let total = plan.price - (plan.price * plan.savings / 100) + plan.deliveryFee;
    if (plan.frequency === 'monthly') total -= 20;
    if (hasReferral) total -= REFERRAL_DISCOUNT;
    return roundMoney(total);
}

// Returns 'valid', 'own' or 'invalid'.
export async function referralStatus(base44, user, code) {
    if (typeof code !== 'string') return 'invalid';
    const normalized = code.trim().toUpperCase();
    if (normalized.length < 4 || normalized.length > 40) return 'invalid';
    const owners = await base44.asServiceRole.entities.User.filter({ referral_code: normalized });
    if (owners.length === 0) return 'invalid';
    return owners.some((owner) => owner.email !== user.email) ? 'valid' : 'own';
}