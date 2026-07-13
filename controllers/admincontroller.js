const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const User = require('../models/User');
const { ORDER_STATUS } = require('../utils/constants');

const getDashboard = async (req, res, next) => {
  try {
    const productsCount = await Product.countDocuments({});
    const categoriesCount = await Category.countDocuments({});
    const ordersCount = await Order.countDocuments({});
    const usersCount = await User.countDocuments({});

    const orders = await Order.find({}).populate('user', 'name').sort({ createdAt: -1 });
    const totalSales = orders.reduce((acc, order) => {
      if (order.orderStatus !== ORDER_STATUS.CANCELLED) {
        return acc + order.totalPrice;
      }
      return acc;
    }, 0);

    const products = await Product.find({}).populate('category').sort({ createdAt: -1 });
    const categories = await Category.find({}).sort({ createdAt: -1 });

    if (req.originalUrl.startsWith('/api')) {
      return res.json({
        success: true,
        data: {
          stats: {
            productsCount,
            categoriesCount,
            ordersCount,
            usersCount,
            totalSales: parseFloat(totalSales.toFixed(2))
          },
          orders,
          products,
          categories
        }
      });
    }

    res.render('admin/dashboard', {
      stats: {
        productsCount,
        categoriesCount,
        ordersCount,
        usersCount,
        totalSales: parseFloat(totalSales.toFixed(2))
      },
      orders,
      products,
      categories,
      success: null,
      error: null
    });
  } catch (error) {
    next(error);
  }
};

const addProduct = async (req, res, next) => {
  const { name, description, price, category, countInStock } = req.body;

  try {
    let imagePath = '/images/default-product.png';
    if (req.file) {
      imagePath = '/uploads/' + req.file.filename;
    }

    const product = await Product.create({
      name,
      description,
      price: Number(price),
      category,
      image: imagePath,
      countInStock: Number(countInStock)
    });

    if (req.originalUrl.startsWith('/api')) {
      return res.status(201).json({ success: true, message: 'Product added successfully', data: product });
    }

    res.redirect('/admin/dashboard');
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  const { name, description, price, category, countInStock } = req.body;
  const productId = req.params.id;

  try {
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).render('404', { message: 'Product not found' });
    }

    product.name = name || product.name;
    product.description = description || product.description;
    product.price = price !== undefined ? Number(price) : product.price;
    product.category = category || product.category;
    product.countInStock = countInStock !== undefined ? Number(countInStock) : product.countInStock;

    if (req.file) {
      product.image = '/uploads/' + req.file.filename;
    }

    await product.save();

    if (req.originalUrl.startsWith('/api')) {
      return res.json({ success: true, message: 'Product updated successfully', data: product });
    }

    res.redirect('/admin/dashboard');
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  const productId = req.params.id;

  try {
    const product = await Product.findByIdAndDelete(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (req.originalUrl.startsWith('/api')) {
      return res.json({ success: true, message: 'Product deleted successfully' });
    }

    res.redirect('/admin/dashboard');
  } catch (error) {
    next(error);
  }
};

const addCategory = async (req, res, next) => {
  const { name, description } = req.body;

  try {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const categoryExists = await Category.findOne({ slug });
    if (categoryExists) {
      const errorMsg = 'Category with a similar name already exists';
      if (req.originalUrl.startsWith('/api')) {
        return res.status(400).json({ success: false, message: errorMsg });
      }
      
      return res.redirect('/admin/dashboard?error=' + encodeURIComponent(errorMsg));
    }

    const category = await Category.create({
      name,
      description: description || '',
      slug
    });

    if (req.originalUrl.startsWith('/api')) {
      return res.status(201).json({ success: true, message: 'Category added successfully', data: category });
    }

    res.redirect('/admin/dashboard');
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  const categoryId = req.params.id;

  try {
    const category = await Category.findByIdAndDelete(categoryId);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    if (req.originalUrl.startsWith('/api')) {
      return res.json({ success: true, message: 'Category deleted successfully' });
    }

    res.redirect('/admin/dashboard');
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  const { orderStatus } = req.body;
  const orderId = req.params.id;

  try {
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.orderStatus = orderStatus;

    if (orderStatus === ORDER_STATUS.DELIVERED) {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
      order.isPaid = true;
      order.paidAt = Date.now();
    } else if (orderStatus === ORDER_STATUS.SHIPPED) {
      order.isDelivered = false;
    } else if (orderStatus === ORDER_STATUS.CANCELLED) {
      for (const item of order.orderItems) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { countInStock: item.quantity }
        });
      }
    }

    await order.save();

    if (req.originalUrl.startsWith('/api')) {
      return res.json({ success: true, message: 'Order status updated successfully', data: order });
    }

    res.redirect('/admin/dashboard');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboard,
  addProduct,
  updateProduct,
  deleteProduct,
  addCategory,
  deleteCategory,
  updateOrderStatus
};
