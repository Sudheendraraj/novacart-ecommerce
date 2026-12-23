const express = require("express");
const router = express.Router();
const { protect, admin } = require("../middleware/auth");
const {
  createOrder,
  getOrderById,
  getMyOrders,
  updateOrderStatus,
  getOrders,
  getOrdersSummary,
} = require("../controllers/orderController");

router.post("/", protect, createOrder);
router.get("/my-orders", protect, getMyOrders);
router.get("/summary", protect, admin, getOrdersSummary);
router.get("/:id", protect, getOrderById);
router.put("/:id/status", protect, admin, updateOrderStatus);
router.get("/", protect, admin, getOrders);

module.exports = router;
