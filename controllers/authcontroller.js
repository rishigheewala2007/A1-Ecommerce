const User = require('../models/User');
const { hashPassword, comparePassword } = require('../utils/hashPassword');
const generateToken = require('../utils/generateToken');

const getRegister = (req, res) => {
  if (req.user) {
    return res.redirect('/');
  }
  res.render('auth/register', { errors: [], formData: {} });
};

const registerUser = async (req, res, next) => {
  const { name, email, password, phone, address } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      const errorMsg = 'A user with this email already exists';
      if (req.originalUrl.startsWith('/api')) {
        return res.status(400).json({ success: false, message: errorMsg });
      }
      return res.status(400).render('auth/register', { 
        errors: [errorMsg], 
        formData: req.body 
      });
    }

    const hashedPassword = await hashPassword(password);
    const isFirstUser = (await User.countDocuments({})) === 0;
    const role = isFirstUser ? 'admin' : 'user';

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone: phone || '',
      address: address || '',
      role
    });

    generateToken(res, user._id);

    if (req.originalUrl.startsWith('/api')) {
      return res.status(201).json({
        success: true,
        message: 'Registration successful',
        data: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    }

    res.redirect('/');
  } catch (error) {
    next(error);
  }
};

const getLogin = (req, res) => {
  if (req.user) {
    return res.redirect('/');
  }
  res.render('auth/login', { errors: [], formData: {} });
};

const loginUser = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      const errorMsg = 'Invalid email or password';
      if (req.originalUrl.startsWith('/api')) {
        return res.status(401).json({ success: false, message: errorMsg });
      }
      return res.status(401).render('auth/login', { 
        errors: [errorMsg], 
        formData: req.body 
      });
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      const errorMsg = 'Invalid email or password';
      if (req.originalUrl.startsWith('/api')) {
        return res.status(401).json({ success: false, message: errorMsg });
      }
      return res.status(401).render('auth/login', { 
        errors: [errorMsg], 
        formData: req.body 
      });
    }

    generateToken(res, user._id);

    if (req.originalUrl.startsWith('/api')) {
      return res.json({
        success: true,
        message: 'Login successful',
        data: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    }

    res.redirect('/');
  } catch (error) {
    next(error);
  }
};

const logoutUser = (req, res) => {
  res.cookie('jwt', '', {
    httpOnly: true,
    expires: new Date(0)
  });

  if (req.originalUrl.startsWith('/api')) {
    return res.json({ success: true, message: 'Logged out successfully' });
  }

  res.redirect('/auth/login');
};

module.exports = {
  getRegister,
  registerUser,
  getLogin,
  loginUser,
  logoutUser
};
