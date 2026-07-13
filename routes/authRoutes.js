const express = require('express');
const router = express.Router();
const { 
  getRegister, 
  registerUser, 
  getLogin, 
  loginUser, 
  logoutUser 
} = require('../controllers/authController');
const { validateRegister, validateLogin } = require('../middleware/validator');
const { authLimiter } = require('../middleware/rateLimiter');
const { optionalUser } = require('../middleware/auth');

router.get('/auth/register', optionalUser, getRegister);
router.post('/auth/register', authLimiter, validateRegister, registerUser);

router.get('/auth/login', optionalUser, getLogin);
router.post('/auth/login', authLimiter, validateLogin, loginUser);

router.get('/auth/logout', logoutUser);

router.post('/api/auth/register', authLimiter, validateRegister, registerUser);
router.post('/api/auth/login', authLimiter, validateLogin, loginUser);
router.post('/api/auth/logout', logoutUser);

module.exports = router;
