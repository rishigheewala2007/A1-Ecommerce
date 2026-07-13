const express = require('express');
const router = express.Router();
const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem
} = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

// WEB VIEWS
router.get('/cart', protect, getCart);
router.post('/cart/add', protect, addToCart);
router.post('/cart/remove/:productId', protect, removeCartItem);

// API ROUTES
router.get('/api/cart', protect, getCart);
router.post('/api/cart/add', protect, addToCart);
router.put('/api/cart/update', protect, updateCartItem);
router.delete('/api/cart/remove/:productId', protect, removeCartItem);

module.exports = router;
