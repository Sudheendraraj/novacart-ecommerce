const asyncHandler = require("../utils/asyncHandler");
const Order = require("../models/Order");
const User = require("../models/User");

const Product = require("../models/Product");
const {
  validateItems,
  calculateOrder,
  validateShipping,
  canView,
  canTransition,
} = require("../utils/orderRules");

exports.createOrder = asyncHandler(async (req, res) => {
  if (req.user.role !== "user") return res.status(403).json({ message: "Use a customer account for checkout." });
  const quantities = validateItems(req.body.orderItems);
  const shippingAddress = validateShipping(req.body.shippingAddress);
  if (req.body.paymentMethod !== "demo")
    return res
      .status(400)
      .json({ message: "Only demo checkout is supported." });
  const products = await Product.find({ _id: { $in: [...quantities.keys()] } });
  const totals = calculateOrder(quantities, products);
  const order = await Order.create({
    user: req.user._id,
    ...totals,
    shippingAddress,
    paymentMethod: "demo",
  });
  res.status(201).json(order);
});

exports.getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate(
    "user",
    "name email",
  );
  if (!order || !canView(order, req.user))
    return res.status(404).json({ message: "Order not found" });
  res.json(order);
});

exports.getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id });
  res.json(orders);
});

exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });
  if (!canTransition(order.status, req.body.status))
    return res.status(400).json({ message: "Invalid status transition." });
  order.status = req.body.status;
  if (req.body.status === "delivered") order.deliveredAt = Date.now();
  await order.save();
  res.json(order);
});

exports.getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find().populate("user", "name email");
  res.json(orders);
});

exports.getOrdersSummary = asyncHandler(async (req, res) => {
  const totalStats = await Order.aggregate([
    {
      $group: {
        _id: null,
        totalOrderValue: { $sum: "$totalPrice" },
        ordersCount: { $sum: 1 },
        paidOrders: {
          $sum: {
            $cond: [{ $eq: ["$status", "paid"] }, 1, 0],
          },
        },
        deliveredOrders: {
          $sum: {
            $cond: [{ $eq: ["$status", "delivered"] }, 1, 0],
          },
        },
      },
    },
  ]);

  const valueByStatus = await Order.aggregate([
    {
      $group: {
        _id: "$status",
        orderValue: { $sum: "$totalPrice" },
        count: { $sum: 1 },
      },
    },
    { $sort: { orderValue: -1 } },
  ]);

  const dailySales = await Order.aggregate([
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
        },
        totalOrderValue: { $sum: "$totalPrice" },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: -1 } },
    { $limit: 14 },
  ]);

  res.json({
    summary: totalStats[0] || {
      totalOrderValue: 0,
      ordersCount: 0,
      paidOrders: 0,
      deliveredOrders: 0,
    },
    valueByStatus,
    dailySales,
  });
});
