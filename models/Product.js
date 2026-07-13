const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please enter product name'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please enter product description']
    },
    price: {
      type: Number,
      required: [true, 'Please enter product price'],
      default: 0.0
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Please specify product category']
    },
    image: {
      type: String,
      default: '/images/default-product.png'
    },
    countInStock: {
      type: Number,
      required: [true, 'Please enter inventory count'],
      default: 0
    },
    rating: {
      type: Number,
      default: 0
    },
    numReviews: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
