const User = require('../models/User');
const Order = require('../models/Order');

const getProfile = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });

    if (req.originalUrl.startsWith('/api')) {
      return res.json({
        success: true,
        data: {
          user: req.user,
          orders
        }
      });
    }

    res.render('user/profile', {
      user: req.user,
      orders,
      success: req.query.success || null,
      errors: req.query.error ? [req.query.error] : []
    });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      if (req.originalUrl.startsWith('/api')) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }
      return res.status(404).render('404', { message: 'User not found' });
    }

    user.name = req.body.name || user.name;
    user.phone = req.body.phone || user.phone;
    user.address = req.body.address || user.address;

    if (req.body.password && req.body.password.trim() !== '') {
      if (req.body.password.length < 6) {
        const errorMsg = 'Password must be at least 6 characters long';
        if (req.originalUrl.startsWith('/api')) {
          return res.status(400).json({ success: false, message: errorMsg });
        }
        return res.redirect('/user/profile?error=' + encodeURIComponent(errorMsg));
      }
      const { hashPassword } = require('../utils/hashPassword');
      user.password = await hashPassword(req.body.password);
    }

    const updatedUser = await user.save();

    if (req.originalUrl.startsWith('/api')) {
      return res.json({
        success: true,
        message: 'Profile updated successfully',
        data: {
          id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          phone: updatedUser.phone,
          address: updatedUser.address
        }
      });
    }

    res.redirect('/user/profile?success=' + encodeURIComponent('Profile updated successfully!'));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile
};
