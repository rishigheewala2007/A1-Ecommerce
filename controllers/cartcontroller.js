const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { TAX_RATE, SHIPPING_PRICE, FREE_SHIPPING_THRESHOLD } = require('../utils/constants');

const calculateCartTotals = (items) => {
  const itemsPrice = items.reduce((acc, item) => {
    if (item.product) {
      return acc + item.product.price * item.quantity;
    }
    return acc;
  }, 0);

  const shippingPrice = itemsPrice >= FREE_SHIPPING_THRESHOLD || itemsPrice === 0 ? 0.0 : SHIPPING_PRICE;
  const taxPrice = parseFloat((itemsPrice * TAX_RATE).toFixed(2));
  const totalPrice = parseFloat((itemsPrice + shippingPrice + taxPrice).toFixed(2));

  return {
    itemsPrice: parseFloat(itemsPrice.toFixed(2)),
    shippingPrice: parseFloat(shippingPrice.toFixed(2)),
    taxPrice,
    totalPrice
  };
};

const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    const totals = calculateCartTotals(cart.items);

    if (req.originalUrl.startsWith('/api')) {
      return res.json({
        success: true,
        data: {
          items: cart.items,
          ...totals
        }
      });
    }

    res.render('cart', {
      cartItems: cart.items,
      ...totals,
      error: req.query.error || null
    });
  } catch (error) {
    next(error);
  }
};

const addToCart = async (req, res, next) => {
  const { productId, quantity } = req.body;
  const qty = Number(quantity) || 1;

  try {
    const product = await Product.findById(productId);
    if (!product) {
      if (req.originalUrl.startsWith('/api')) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }
      return res.redirect('/cart?error=' + encodeURIComponent('Product not found'));
    }

    if (product.countInStock < qty) {
      const errorMsg = 'Not enough stock available';
      if (req.originalUrl.startsWith('/api')) {
        return res.status(400).json({ success: false, message: errorMsg });
      }
      return res.redirect('/cart?error=' + encodeURIComponent(errorMsg));
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);

    if (itemIndex > -1) {
      const newQty = cart.items[itemIndex].quantity + qty;
      if (product.countInStock < newQty) {
        const errorMsg = 'Requested quantity exceeds stock availability';
        if (req.originalUrl.startsWith('/api')) {
          return res.status(400).json({ success: false, message: errorMsg });
        }
        return res.redirect('/cart?error=' + encodeURIComponent(errorMsg));
      }
      cart.items[itemIndex].quantity = newQty;
    } else {
      cart.items.push({ product: productId, quantity: qty });
    }

    await cart.save();

    if (req.originalUrl.startsWith('/api')) {
      return res.json({ success: true, message: 'Product added to cart', data: cart });
    }

    res.redirect('/cart');
  } catch (error) {
    next(error);
  }
};

const updateCartItem = async (req, res, next) => {
  const { productId, quantity } = req.body;
  const qty = Number(quantity);

  try {
    if (qty <= 0) {
      return res.status(400).json({ success: false, message: 'Quantity must be greater than 0' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (product.countInStock < qty) {
      return res.status(400).json({ success: false, message: `Only ${product.countInStock} items available in stock` });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity = qty;
      await cart.save();
      
      const populatedCart = await cart.populate('items.product');
      const totals = calculateCartTotals(populatedCart.items);

      return res.json({
        success: true,
        message: 'Cart updated',
        data: {
          items: populatedCart.items,
          ...totals
        }
      });
    }

    return res.status(404).json({ success: false, message: 'Item not found in cart' });
  } catch (error) {
    next(error);
  }
};

const removeCartItem = async (req, res, next) => {
  const { productId } = req.params;

  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    cart.items = cart.items.filter(item => item.product.toString() !== productId);
    await cart.save();

    if (req.originalUrl.startsWith('/api')) {
      const populatedCart = await cart.populate('items.product');
      const totals = calculateCartTotals(populatedCart.items);
      return res.json({
        success: true,
        message: 'Item removed from cart',
        data: {
          items: populatedCart.items,
          ...totals
        }
      });
    }

    res.redirect('/cart');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem
};
