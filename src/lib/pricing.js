// Delivery fee shown in the cart and at checkout. Prices already include GST, so no tax is added.
// Keep in sync with base44/shared/pricing.ts, which is what customers are actually charged.
export const DELIVERY_FEE = 8.99;
export const FREE_DELIVERY_THRESHOLD = 50;

export const PICKUP_ADDRESS = { street: '377 Enmore Road', city: 'Marrickville', state: 'NSW', zip: '2204' };

// Pickup is always free.
export const getDeliveryFee = (subtotal, method = 'delivery') =>
  method === 'pickup' || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;