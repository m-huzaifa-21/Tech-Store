const express = require('express');
const {
  getProducts,
  getFeaturedCollections,
  searchProducts,
  getProductById,
} = require('../controllers/productController');

const router = express.Router();

router.get('/', getProducts);
router.get('/featured', getFeaturedCollections);
router.get('/search', searchProducts);
router.get('/:id', getProductById);

module.exports = router;
