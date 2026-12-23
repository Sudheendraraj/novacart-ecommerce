const asyncHandler = require("../utils/asyncHandler");
const Category = require("../models/Category");
const Product = require("../models/Product");
exports.getCategories = asyncHandler(async (req, res) =>
  res.json(await Category.find().sort({ name: 1 })),
);
exports.createCategory = asyncHandler(async (req, res) => {
  const { name, slug } = req.body;
  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 100 ||
    typeof slug !== "string" ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
  )
    return res.status(400).json({ message: "Invalid category" });
  res.status(201).json(await Category.create({ name: name.trim(), slug }));
});
exports.deleteCategory = asyncHandler(async (req, res) => {
  if (await Product.exists({ category: req.params.id }))
    return res.status(409).json({ message: "Category contains products" });
  if (!(await Category.findByIdAndDelete(req.params.id)))
    return res.status(404).json({ message: "Category not found" });
  res.json({ message: "Category removed" });
});
