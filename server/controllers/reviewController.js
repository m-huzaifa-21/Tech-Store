const Review = require('../models/Review');
const Order = require('../models/Order');
const Product = require('../models/Product');

const recalculateProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: productId } },
    {
      $group: {
        _id: '$product',
        avgRating: { $avg: '$rating' },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  await Product.findByIdAndUpdate(productId, {
    rating: stats[0] ? Number(stats[0].avgRating.toFixed(1)) : 0,
    numReviews: stats[0] ? stats[0].numReviews : 0,
  });
};

// @desc    Get all reviews for a product
// @route   GET /api/reviews/product/:productId
// @access  Public
const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check if authenticated user has an unreviewed delivered order for this product
// @route   GET /api/reviews/can-review/:productId
// @access  Private
const checkReviewEligibility = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const deliveredOrders = await Order.find({
      user: req.user._id,
      orderStatus: 'Delivered',
      'items.product': productId,
    }).select('_id');

    if (deliveredOrders.length === 0) {
      return res.status(200).json({
        success: true,
        canReview: false,
        reason: 'Only customers with a delivered purchase of this product can submit a review.',
      });
    }

    const existingReviews = await Review.find({
      user: req.user._id,
      product: productId,
    }).select('order');

    const reviewedOrderIds = new Set(existingReviews.map((r) => String(r.order)));
    const eligibleOrder = deliveredOrders.find((o) => !reviewedOrderIds.has(String(o._id)));

    if (!eligibleOrder) {
      return res.status(200).json({
        success: true,
        canReview: false,
        alreadyReviewed: true,
        reason: 'You have already reviewed this product for your delivered purchase.',
      });
    }

    res.status(200).json({
      success: true,
      canReview: true,
      orderId: eligibleOrder._id,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit a verified-purchase product review
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res, next) => {
  try {
    const { productId, rating, title, comment } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    // Find a Delivered order by this user containing this product that hasn't been reviewed
    const deliveredOrders = await Order.find({
      user: req.user._id,
      orderStatus: 'Delivered',
      'items.product': product._id,
    }).select('_id');

    if (deliveredOrders.length === 0) {
      res.status(403);
      throw new Error('Only verified purchasers whose order has been delivered can review this product.');
    }

    const existingReviews = await Review.find({
      user: req.user._id,
      product: product._id,
    }).select('order');

    const reviewedOrderIds = new Set(existingReviews.map((r) => String(r.order)));
    const eligibleOrder = deliveredOrders.find((o) => !reviewedOrderIds.has(String(o._id)));

    if (!eligibleOrder) {
      res.status(409);
      throw new Error('You have already submitted a review for this purchase.');
    }

    const review = await Review.create({
      user: req.user._id,
      product: product._id,
      order: eligibleOrder._id,
      rating: Number(rating),
      title: title.trim(),
      comment: comment.trim(),
    });

    await recalculateProductRating(product._id);

    const populatedReview = await Review.findById(review._id).populate('user', 'name');

    res.status(201).json({
      success: true,
      message: 'Thank you for your verified review!',
      review: populatedReview,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProductReviews,
  checkReviewEligibility,
  createReview,
};
