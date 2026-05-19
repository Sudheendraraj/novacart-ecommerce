const asyncHandler = require('express-async-handler');
const Category = require('../models/Category');

exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find();
  res.json(categories);
});

exports.createCategory = asyncHandler(async (req, res) => {
  const { name, slug } = req.body;
  const exists = await Category.findOne({ slug });
  if (exists) return res.status(400).json({ message: 'Category slug exists' });
  const category = await Category.create({ name, slug });
  res.status(201).json(category);
});

exports.deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ message: 'Category not found' });
  await category.remove();
  res.json({ message: 'Category removed' });
});
