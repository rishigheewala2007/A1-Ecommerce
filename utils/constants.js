module.exports = {
  // User Roles
  ROLES: {
    USER: 'user',
    ADMIN: 'admin'
  },

  // Order Statuses
  ORDER_STATUS: {
    PENDING: 'Pending',
    PROCESSING: 'Processing',
    SHIPPED: 'Shipped',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled'
  },

  // Financial constants
  TAX_RATE: 0.1, // 10% tax
  SHIPPING_PRICE: 10.0, // Flat $10 shipping
  FREE_SHIPPING_THRESHOLD: 100.0 // Free shipping for orders above $100
};
