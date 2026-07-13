/**
 * Simple registration validator
 */
const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body;
  const errors = [];

  if (!name || name.trim() === '') {
    errors.push('Name is required');
  }

  if (!email || email.trim() === '') {
    errors.push('Email is required');
  } else {
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      errors.push('Please enter a valid email address');
    }
  }

  if (!password || password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }

  if (errors.length > 0) {
    if (req.originalUrl.startsWith('/api') || req.headers.accept.includes('application/json')) {
      return res.status(400).json({ success: false, errors });
    }
    // Render the template again with the errors
    return res.status(400).render('auth/register', { 
      errors, 
      formData: req.body 
    });
  }

  next();
};

/**
 * Simple login validator
 */
const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || email.trim() === '') {
    errors.push('Email is required');
  }
  if (!password || password.trim() === '') {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    if (req.originalUrl.startsWith('/api') || req.headers.accept.includes('application/json')) {
      return res.status(400).json({ success: false, errors });
    }
    return res.status(400).render('auth/login', { 
      errors, 
      formData: req.body 
    });
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin
};
