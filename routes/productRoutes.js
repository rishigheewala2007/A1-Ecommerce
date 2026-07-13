const express = require('express');
const router = express.Router();
const {
  getHome,
  getShop,
  getProductDetails,
  getProductsByCategory,
  searchProducts,
  addProductReview,
  getAbout,
  getContact
} = require('../controllers/productController');
const { protect, optionalUser } = require('../middleware/auth');

router.get('/', optionalUser, getHome);
router.get('/shop', optionalUser, getShop);
router.get('/about', optionalUser, getAbout);
router.get('/contact', optionalUser, getContact);
router.get('/search', optionalUser, searchProducts);
router.get('/category/:slug', optionalUser, getProductsByCategory);
router.get('/product/:id', optionalUser, getProductDetails);
router.post('/product/:id/reviews', protect, addProductReview);

router.get('/api/products', getShop);
router.get('/api/products/:id', getProductDetails);
router.post('/api/products/:id/reviews', protect, addProductReview);

module.exports = router;
