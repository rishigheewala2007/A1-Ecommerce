const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { TAX_RATE, SHIPPING_PRICE, FREE_SHIPPING_THRESHOLD } = require('../utils/constants');

const getCheckout = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    
    if (!cart || cart.items.length === 0) {
      return res.redirect('/cart');
    }

    const itemsPrice = cart.items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const shippingPrice = itemsPrice >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_PRICE;
    const taxPrice = parseFloat((itemsPrice * TAX_RATE).toFixed(2));
    const totalPrice = parseFloat((itemsPrice + shippingPrice + taxPrice).toFixed(2));

    res.render('checkout', {
      cartItems: cart.items,
      user: req.user,
      itemsPrice: parseFloat(itemsPrice.toFixed(2)),
      shippingPrice: parseFloat(shippingPrice.toFixed(2)),
      taxPrice,
      totalPrice,
      error: req.query.error || null
    });
  } catch (error) {
    next(error);
  }
};

const createOrder = async (req, res, next) => {
  const { address, city, postalCode, country, paymentMethod } = req.body;

  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

    if (!cart || cart.items.length === 0) {
      if (req.originalUrl.startsWith('/api')) {
        return res.status(400).json({ success: false, message: 'No items in cart' });
      }
      return res.redirect('/cart');
    }

    const orderItems = [];
    for (const item of cart.items) {
      const product = await Product.findById(item.product._id);
      
      if (!product) {
        throw new Error(`Product ${item.product.name} not found`);
      }

      if (product.countInStock < item.quantity) {
        const errorMsg = `Not enough stock available for ${product.name}. Available: ${product.countInStock}`;
        if (req.originalUrl.startsWith('/api')) {
          return res.status(400).json({ success: false, message: errorMsg });
        }
        return res.redirect('/checkout?error=' + encodeURIComponent(errorMsg));
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        quantity: item.quantity,
        price: product.price,
        image: product.image
      });
    }

    const itemsPrice = orderItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const shippingPrice = itemsPrice >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_PRICE;
    const taxPrice = parseFloat((itemsPrice * TAX_RATE).toFixed(2));
    const totalPrice = parseFloat((itemsPrice + shippingPrice + taxPrice).toFixed(2));

    const order = await Order.create({
      user: req.user._id,
      orderItems,
      shippingAddress: { address, city, postalCode, country },
      paymentMethod: paymentMethod || 'Cash on Delivery',
      itemsPrice: parseFloat(itemsPrice.toFixed(2)),
      shippingPrice: parseFloat(shippingPrice.toFixed(2)),
      taxPrice,
      totalPrice
    });

    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { countInStock: -item.quantity }
      });
    }

    cart.items = [];
    await cart.save();

    if (req.originalUrl.startsWith('/api')) {
      return res.status(201).json({
        success: true,
        message: 'Order created successfully',
        data: order
      });
    }

    res.redirect('/user/profile');
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (!order) {
      if (req.originalUrl.startsWith('/api')) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }
      return res.status(404).render('404', { message: 'Order not found' });
    }

    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      if (req.originalUrl.startsWith('/api')) {
        return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
      }
      return res.status(403).render('404', { message: 'Unauthorized access' });
    }

    if (req.originalUrl.startsWith('/api')) {
      return res.json({ success: true, data: order });
    }

    res.render('order-details', {
      order
    });
  } catch (error){
    next(error);
  }
};

module.exports = {
  getCheckout,
  createOrder,
  getOrderById
};
