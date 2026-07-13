const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token = req.cookies.jwt;

  const handleUnauthorized = () => {
    if (req.originalUrl.startsWith('/api')) {
      return res.status(401).json({ success: false, message: 'Not authorized, please login' });
    }
    return res.redirect('/auth/login');
  };

  if (!token) {
    return handleUnauthorized();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return handleUnauthorized();
    }

    req.user = user;
    res.locals.user = user;

    next();
  } catch (error) {
    console.error('Authentication Error:', error.message);
    return handleUnauthorized();
  }
};

const optionalUser = async (req, res, next) => {
  const token = req.cookies.jwt;
  res.locals.user = null;

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (user) {
        req.user = user;
        res.locals.user = user;
      }
    } catch (error) {
    }
  }
  next();
};

module.exports = {
  protect,
  optionalUser
};
