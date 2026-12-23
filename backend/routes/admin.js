const express = require("express");
const router = express.Router();
const { protect, admin } = require("../middleware/auth");
const User = require("../models/User");

router.get("/users", protect, admin, async (req, res, next) => {
  const users = await User.find().select("name email role createdAt");
  res.json(users);
});

module.exports = router;
