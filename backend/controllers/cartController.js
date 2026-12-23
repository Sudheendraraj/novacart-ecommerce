const asyncHandler = require("../utils/asyncHandler");
const User = require("../models/User");
const Product = require("../models/Product");

exports.getCart = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate("cart.product");
  res.json(user.cart || []);
});

exports.addToCart = asyncHandler(async (req, res) => {
  const { productId, qty = 1 } = req.body;
  if (!Number.isInteger(qty) || qty < 1 || qty > 99)
    return res.status(400).json({ message: "Invalid quantity" });
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message: "Product not found" });
  const user = await User.findById(req.user._id);
  const existing = user.cart.find((i) => i.product.toString() === productId);
  if ((existing?.qty || 0) + qty > product.countInStock)
    return res.status(400).json({ message: "Insufficient stock" });
  if (existing) existing.qty = existing.qty + Number(qty);
  else user.cart.push({ product: product._id, qty });
  await user.save();
  res.json(user.cart);
});

exports.removeFromCart = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const user = await User.findById(req.user._id);
  user.cart = user.cart.filter((i) => i.product.toString() !== productId);
  await user.save();
  res.json(user.cart);
});

exports.updateQty = asyncHandler(async (req, res) => {
  const { productId, qty } = req.body;
  const user = await User.findById(req.user._id);
  const item = user.cart.find((i) => i.product.toString() === productId);
  if (!item) return res.status(404).json({ message: "Item not in cart" });
  const product = await Product.findById(productId);
  if (
    !Number.isInteger(qty) ||
    qty < 1 ||
    qty > 99 ||
    !product ||
    qty > product.countInStock
  )
    return res
      .status(400)
      .json({ message: "Invalid quantity or insufficient stock" });
  item.qty = qty;
  await user.save();
  res.json(user.cart);
});
