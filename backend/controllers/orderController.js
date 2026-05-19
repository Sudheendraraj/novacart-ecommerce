const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const User = require('../models/User');

exports.createOrder = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod, itemsPrice, taxPrice, shippingPrice, totalPrice } = req.body;
  if (!orderItems || orderItems.length === 0) return res.status(400).json({ message: 'No order items' });
  const order = new Order({ user: req.user._id, orderItems, shippingAddress, paymentMethod, itemsPrice, taxPrice, shippingPrice, totalPrice });
  await order.save();
  res.status(201).json(order);
});

exports.getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
});

exports.getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id });
  res.json(orders);
});

exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  order.status = req.body.status || order.status;
  if (req.body.status === 'paid') order.paidAt = Date.now();
  if (req.body.status === 'delivered') order.deliveredAt = Date.now();
  await order.save();
  res.json(order);
});

exports.getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find().populate('user', 'name email');
  res.json(orders);
});

exports.getOrdersSummary = asyncHandler(async (req, res) => {
  const totalStats = await Order.aggregate([
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$totalPrice' },
        ordersCount: { $sum: 1 },
        paidOrders: {
          $sum: {
            $cond: [{ $eq: ['$status', 'paid'] }, 1, 0],
          },
        },
        deliveredOrders: {
          $sum: {
            $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0],
          },
        },
      },
    },
  ])

  const revenueByStatus = await Order.aggregate([
    {
      $group: {
        _id: '$status',
        revenue: { $sum: '$totalPrice' },
        count: { $sum: 1 },
      },
    },
    { $sort: { revenue: -1 } },
  ])

  const dailySales = await Order.aggregate([
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
        },
        totalRevenue: { $sum: '$totalPrice' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: -1 } },
    { $limit: 14 },
  ])

  res.json({
    summary: totalStats[0] || { totalRevenue: 0, ordersCount: 0, paidOrders: 0, deliveredOrders: 0 },
    revenueByStatus,
    dailySales,
  })
})
