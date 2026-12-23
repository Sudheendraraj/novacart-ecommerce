const jwt = require("jsonwebtoken");
const asyncHandler = require("../utils/asyncHandler");
const User = require("../models/User");

exports.protect = asyncHandler(async (req, res, next) => {
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }
  if (!token)
    return res.status(401).json({ message: "Not authorized, token missing" });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select(
      "-password -resetPasswordToken -resetPasswordExpires",
    );
    if (!req.user)
      return res.status(401).json({ message: "Account unavailable." });
    next();
  } catch (error) {
    res.status(401).json({ message: "Not authorized, token failed" });
  }
});

exports.admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") next();
  else res.status(403).json({ message: "Admin resources. Access denied." });
};
