const asyncHandler = require("../utils/asyncHandler");
const Product = require("../models/Product");
const Category = require("../models/Category");
const Review = require("../models/Review");
const validId = (value) =>
  typeof value === "string" && /^[a-f0-9]{24}$/i.test(value);
const bad = (message) => Object.assign(new Error(message), { status: 400 });
async function fields(body) {
  const {
    title,
    description = "",
    price,
    category,
    countInStock,
    images = [],
  } = body;
  if (
    typeof title !== "string" ||
    !title.trim() ||
    title.length > 150 ||
    typeof description !== "string" ||
    description.length > 3000 ||
    !Number.isFinite(price) ||
    price < 0 ||
    price > 100000 ||
    !Number.isInteger(countInStock) ||
    countInStock < 0 ||
    countInStock > 100000 ||
    !validId(category) ||
    !(await Category.exists({ _id: category }))
  )
    throw bad("Invalid product fields.");
  if (
    !Array.isArray(images) ||
    images.length > 6 ||
    images.some(
      (url) =>
        typeof url !== "string" ||
        url.length > 2048 ||
        !/^https:\/\//i.test(url),
    )
  )
    throw bad("Use HTTPS image URLs.");
  return {
    title: title.trim(),
    description,
    price: Math.round(price * 100) / 100,
    category,
    countInStock,
    images,
  };
}
exports.createProduct = asyncHandler(async (req, res) =>
  res.status(201).json(await Product.create(await fields(req.body))),
);
exports.getProducts = asyncHandler(async (req, res) => {
  const int = (value, fallback, max) =>
    Math.max(
      1,
      Math.min(
        max,
        Number.isSafeInteger(Number(value)) ? Number(value) : fallback,
      ),
    );
  const page = int(req.query.page, 1, 10000),
    limit = int(req.query.limit, 12, 60);
  const search =
    typeof req.query.search === "string"
      ? req.query.search.trim().slice(0, 100)
      : "";
  const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const filter = {};
  if (search)
    filter.$or = [
      { title: { $regex: escape(search), $options: "i" } },
      { description: { $regex: escape(search), $options: "i" } },
    ];
  if (req.query.category) {
    if (!validId(req.query.category)) throw bad("Invalid category");
    filter.category = req.query.category;
  }
  const min = req.query.min === undefined ? 0 : Number(req.query.min),
    max = req.query.max === undefined ? 100000 : Number(req.query.max);
  if (!Number.isFinite(min) || !Number.isFinite(max) || min < 0 || max < min)
    throw bad("Invalid price range");
  filter.price = { $gte: min, $lte: max };
  const sort = {
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { ratings: -1 },
    newest: { createdAt: -1 },
  }[req.query.sort] || { createdAt: -1 };
  const [total, products] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter)
      .sort({ ...sort, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("category"),
  ]);
  res.json({ products, page, pages: Math.ceil(total / limit), total });
});
exports.getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate("category")
    .populate({ path: "reviews", populate: { path: "user", select: "name" } });
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json(product);
});
exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    await fields(req.body),
    { new: true, runValidators: true },
  );
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json(product);
});
exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json({ message: "Product removed" });
});
exports.createReview = asyncHandler(async (req, res) => {
  const { rating, comment = "" } = req.body;
  if (
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5 ||
    typeof comment !== "string" ||
    comment.length > 1000
  )
    throw bad("Invalid review");
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });
  if (await Review.exists({ user: req.user._id, product: product._id }))
    return res
      .status(409)
      .json({ message: "You already reviewed this product" });
  const review = await Review.create({
    user: req.user._id,
    product: product._id,
    rating,
    comment,
  });
  product.reviews.push(review._id);
  const all = await Review.find({ product: product._id });
  product.numReviews = all.length;
  product.ratings = all.reduce((sum, r) => sum + r.rating, 0) / all.length;
  await product.save();
  res.status(201).json(review);
});
