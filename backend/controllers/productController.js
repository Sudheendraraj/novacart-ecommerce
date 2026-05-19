const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const Review = require('../models/Review');

exports.createProduct = asyncHandler(async (req, res) => {
  const { title, description, price, category, countInStock } = req.body;
  const images = (req.files || []).map(f => f.path);
  const product = new Product({ title, description, price, category, countInStock, images });
  await product.save();
  res.status(201).json(product);
});

exports.getProducts = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const pageSize = Number(req.query.limit) || 12;
  const search = req.query.search || '';
  const categoryFilter = req.query.category || '';
  const min = req.query.min ? Number(req.query.min) : 0;
  const max = req.query.max ? Number(req.query.max) : Number.MAX_SAFE_INTEGER;
  const sort = req.query.sort || 'newest';

  const keyword = search ? { title: { $regex: search, $options: 'i' } } : {};
  const category = categoryFilter ? { category: categoryFilter } : {};

  const priceFilter = { price: { $gte: min, $lte: max } };
  const filter = { ...keyword, ...category, ...priceFilter };

  const count = await Product.countDocuments(filter);

  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc') sortOption = { price: 1 };
  if (sort === 'price_desc') sortOption = { price: -1 };
  if (sort === 'rating') sortOption = { ratings: -1 };

  const products = await Product.find(filter)
    .sort(sortOption)
    .skip(pageSize * (page - 1))
    .limit(pageSize)
    .populate('category');

  res.json({ products, page, pages: Math.ceil(count / pageSize), total: count });
});

exports.getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate({ path: 'reviews', populate: { path: 'user', select: 'name' } });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  const { title, description, price, category, countInStock } = req.body;
  product.title = title || product.title;
  product.description = description || product.description;
  product.price = price || product.price;
  product.category = category || product.category;
  product.countInStock = countInStock || product.countInStock;
  if (req.files && req.files.length) product.images = req.files.map(f => f.path);
  await product.save();
  res.json(product);
});

exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  await product.remove();
  res.json({ message: 'Product removed' });
});

exports.createReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  const review = new Review({ user: req.user._id, product: product._id, rating, comment });
  await review.save();
  product.reviews.push(review._id);
  product.numReviews = product.reviews.length;
  const all = await Review.find({ product: product._id });
  product.ratings = all.length ? all.reduce((s, r) => s + r.rating, 0) / all.length : 0;
  await product.save();
  res.status(201).json(review);
});
