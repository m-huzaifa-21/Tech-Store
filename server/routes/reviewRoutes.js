const express = require('express');
const { body } = require('express-validator');
const {
  getProductReviews,
  checkReviewEligibility,
  createReview,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/product/:productId', getProductReviews);
router.get('/can-review/:productId', protect, checkReviewEligibility);
router.post(
  '/',
  protect,
  [
    body('productId').isMongoId().withMessage('Valid product ID is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('title').trim().isLength({ min: 3, max: 120 }).withMessage('Review title must be 3–120 characters'),
    body('comment').trim().isLength({ min: 5, max: 1000 }).withMessage('Review comment must be 5–1000 characters'),
  ],
  validate,
  createReview
);

module.exports = router;
