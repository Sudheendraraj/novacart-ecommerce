const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  createReview
} = require('../controllers/productController');
const { protect, admin } = require('../middleware/auth');

router.get('/', getProducts);
router.post('/', protect, admin, upload.array('images', 6), createProduct);
router.get('/:id', getProductById);
router.put('/:id', protect, admin, upload.array('images', 6), updateProduct);
router.delete('/:id', protect, admin, deleteProduct);
router.post('/:id/reviews', protect, createReview);

module.exports = router;
