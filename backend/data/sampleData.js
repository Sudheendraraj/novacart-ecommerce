const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();
const connectDB = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');

const seed = async () => {
  try {
    await connectDB();
    await User.deleteMany();
    await Product.deleteMany();
    await Category.deleteMany();

    const admin = await User.create({ name: 'Admin', email: 'admin@example.com', password: 'password', role: 'admin' });
    const user = await User.create({ name: 'John', email: 'john@example.com', password: 'password' });

    const cat1 = await Category.create({ name: 'Electronics', slug: 'electronics' });
    const cat2 = await Category.create({ name: 'Books', slug: 'books' });

    const p1 = await Product.create({ title: 'Wireless Headphones', description: 'Noise cancelling', price: 99.99, category: cat1._id, countInStock: 50 });
    const p2 = await Product.create({ title: 'Learn Node.js', description: 'A book about Node', price: 29.99, category: cat2._id, countInStock: 120 });

    console.log('Seeded data');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
