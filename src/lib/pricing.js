// Delivery fee shown in the cart and at checkout. Prices already include GST, so no tax is added.
// Keep in sync with base44/shared/pricing.ts, which is what customers are actually charged.
export const DELIVERY_FEE = 8.99;
export const FREE_DELIVERY_THRESHOLD = 50;

export const getDeliveryFee = (subtotal) => (subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE);