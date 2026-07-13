const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Product = require('./models/Product');
const Category = require('./models/Category');
const Order = require('./models/Order');
const Cart = require('./models/Cart');
const Review = require('./models/Review');

dotenv.config();

const categoriesData = [
  { name: 'Electronics', description: 'Gadgets, devices, and accessories', slug: 'electronics' },
  { name: 'Apparel', description: 'Premium garments and stylish shoes', slug: 'apparel' },
  { name: 'Fitness', description: 'Weights, athletic gear, and supplements', slug: 'fitness' },
  { name: 'Home & Living', description: 'Furniture, decor, and daily essentials', slug: 'home-living' },
  { name: 'Beauty & Personal Care', description: 'Skincare, grooming, and wellness products', slug: 'beauty-personal-care' }
];

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce');
    console.log('Database connected for seeding...');

    await Product.deleteMany({});
    await Category.deleteMany({});
    await Order.deleteMany({});
    await Review.deleteMany({});
    await Cart.deleteMany({});
    console.log('Cleared existing collections...');

    const createdCategories = await Category.insertMany(categoriesData);
    console.log('Seeded categories successfully!');
    const electronicsId = createdCategories.find(c => c.slug === 'electronics')._id;
    const apparelId = createdCategories.find(c => c.slug === 'apparel')._id;
    const fitnessId = createdCategories.find(c => c.slug === 'fitness')._id;

    const productsData = [
      {
        name: 'Apex Mechanical Keyboard',
        description: 'RGB mechanical gaming keyboard with clicky blue switches, robust build, and anti-ghosting technology.',
        price: 89.99,
        category: electronicsId,
        image: '/images/keyboard.jpg',
        countInStock: 25,
        rating: 4.5,
        numReviews: 2
      },
      {
        name: 'Quantum Wireless Mouse',
        description: 'Ergonomic wireless mouse with adjustable DPI settings, charging dock, and long-life battery.',
        price: 49.99,
        category: electronicsId,
        image: '/images/mouse.jpg',
        countInStock: 40,
        rating: 4.0,
        numReviews: 1
      },
      {
        name: 'Aero Breathable Trainers',
        description: 'Modern, high-cushioning running shoes designed for high comfort and peak running performance.',
        price: 119.99,
        category: apparelId,
        image: '/images/shoes.jpg',
        countInStock: 12,
        rating: 5.0,
        numReviews: 1
      },
      {
        name: 'Steel Grip Hex Dumbbells (15kg)',
        description: 'Cast iron dumbbells coated in rubber for safety, hexagonal shape to prevent rolling, and non-slip handle.',
        price: 59.99,
        category: fitnessId,
        image: '/images/dumbbells.jpg',
        countInStock: 8,
        rating: 4.8,
        numReviews: 5
      }
    ];
    await Product.insertMany(productsData);
    console.log('Seeded products successfully!');

    console.log('Database Seeding Complete.');
    process.exit(0);
  } catch (error) {
    console.error(`Seeding error: ${error.message}`);
    process.exit(1);
  }
};

seedData();
