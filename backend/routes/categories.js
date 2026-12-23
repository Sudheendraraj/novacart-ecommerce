const express = require("express");
const router = express.Router();
const { protect, admin } = require("../middleware/auth");
const {
  getCategories,
  createCategory,
  deleteCategory,
} = require("../controllers/categoryController");
router.get("/", getCategories);
router.post("/", protect, admin, createCategory);
router.delete("/:id", protect, admin, deleteCategory);
module.exports = router;
