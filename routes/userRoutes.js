const express = require('express');
const router = express.Router();
const { getProfile, updateProfile } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.get('/user/profile', protect, getProfile);
router.post('/user/profile', protect, updateProfile);

router.get('/api/user/profile', protect, getProfile);
router.put('/api/user/profile', protect, updateProfile);

module.exports = router;
