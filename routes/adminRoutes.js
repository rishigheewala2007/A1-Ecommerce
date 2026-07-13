const express = require('express');
const router = express.Router();
const {
  getDashboard,
  addProduct,
  updateProduct,
  deleteProduct,
  addCategory,
  deleteCategory,
  updateOrderStatus
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const admin = require('../middleware/admin');
const { uploadSingleImage } = require('../middleware/upload');

// WEB VIEWS
router.get('/admin/dashboard', protect, admin, getDashboard);
router.post('/admin/products', protect, admin, uploadSingleImage, addProduct);
router.post('/admin/products/:id', protect, admin, uploadSingleImage, updateProduct);
router.post('/admin/products/delete/:id', protect, admin, deleteProduct);
router.post('/admin/categories', protect, admin, addCategory);
router.post('/admin/categories/delete/:id', protect, admin, deleteCategory);
router.post('/admin/orders/:id/status', protect, admin, updateOrderStatus);

// API ROUTES
router.get('/api/admin/dashboard', protect, admin, getDashboard);
router.post('/api/api/admin/products', protect, admin, uploadSingleImage, addProduct);
router.put('/api/admin/products/:id', protect, admin, uploadSingleImage, updateProduct);
router.delete('/api/admin/products/:id', protect, admin, deleteProduct);
router.post('/api/admin/categories', protect, admin, addCategory);
router.delete('/api/admin/categories/:id', protect, admin, deleteCategory);
router.put('/api/admin/orders/:id/status', protect, admin, updateOrderStatus);

module.exports = router;
