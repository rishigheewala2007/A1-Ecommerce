const express = require('express');
const router = express.Router();
const {
  getCheckout,
  createOrder,
  getOrderById
} = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

router.get('/checkout', protect, getCheckout);
router.post('/orders', protect, createOrder);
router.get('/order/:id', protect, getOrderById);

router.post('/api/orders', protect, createOrder);
router.get('/api/orders/:id', protect, getOrderById);

module.exports = router;
