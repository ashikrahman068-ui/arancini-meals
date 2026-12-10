// Goal plans shown on the Plans page and the homepage.
// pricePerMeal is GST-inclusive. null = not set yet (shown as "To be confirmed").
export const GOAL_PLANS = [
  {
    id: 'fat-burners',
    name: 'Fat Burners',
    focus: 'Calorie-controlled, high protein',
    description: 'Portion-controlled meals that keep protein high while you lose fat.',
    pricePerMeal: null
  },
  {
    id: 'bulking-up',
    name: 'Bulking Up',
    focus: 'High calorie, muscle building',
    description: 'Bigger, energy-dense meals to fuel training and build muscle.',
    pricePerMeal: null
  },
  {
    id: 'stay-lean',
    name: 'Stay Lean',
    focus: 'Balanced maintenance',
    description: 'Balanced everyday meals to hold your weight and stay energised.',
    pricePerMeal: null
  }
];

export const PLAN_MEALS = { min: 12, max: 15, desserts: 2 };

// Upfront discount (%) for each billing option. null = not set yet.
export const FREQUENCIES = [
  { id: 'weekly', label: 'Weekly', discount: 0 },
  { id: 'bi-weekly', label: 'Bi-weekly', discount: null },
  { id: 'monthly', label: 'Monthly', discount: null }
];

export const PLAN_DELIVERY_FEE = 10;

// Used for "From $X per meal" until a goal plan price is set.
const FROM_PRICE_FALLBACK = 14.99;
export const fromPricePerMeal = () => {
  const prices = GOAL_PLANS.map((plan) => plan.pricePerMeal).filter(Boolean);
  return prices.length ? Math.min(...prices) : FROM_PRICE_FALLBACK;
};

// Plans customers can order today. Keep in sync with base44/shared/pricing.ts, which sets the actual charge.
export const ORDERABLE_PLANS = [
  { id: 'weekly-5', name: 'Weekly Essentials', period: 'week', meals: '5 meals per week', price: 59.99, deliveryFee: 10, savings: 10 },
  { id: 'weekly-10', name: 'Weekly Premium', period: 'week', meals: '10 meals per week', price: 109.99, deliveryFee: 10, savings: 15, popular: true },
  { id: 'bi-weekly-10', name: 'Bi-Weekly Plan', period: '2 weeks', meals: '10 meals every 2 weeks', price: 99.99, deliveryFee: 10, savings: 12 },
  { id: 'monthly-20', name: 'Monthly Bundle', period: 'month', meals: '20 meals per month', price: 189.99, deliveryFee: 20, savings: 20 }
];