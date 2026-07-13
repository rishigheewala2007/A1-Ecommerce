const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(express.static(path.join(__dirname, 'public')));

const { apiLimiter } = require('./middleware/rateLimiter');
app.use('/api', apiLimiter);

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');

app.use('/', authRoutes);
app.use('/', userRoutes);
app.use('/', productRoutes);
app.use('/', cartRoutes);
app.use('/', orderRoutes);
app.use('/', adminRoutes);

app.use((req, res, next) => {
  if (req.originalUrl.startsWith('/images/') || req.originalUrl.startsWith('/css/') || req.originalUrl.startsWith('/js/') || req.originalUrl.startsWith('/uploads/')) {
    return res.status(404).end();
  }

  res.status(404);
  const error = new Error(`Page Not Found - ${req.originalUrl}`);
  next(error);
});

const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

module.exports = app;
