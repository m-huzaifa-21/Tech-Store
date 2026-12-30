const User = require('../models/User');
const Product = require('../models/Product');

// @desc    Get user's wishlist
// @route   GET /api/wishlist
// @access  Private
const getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      match: { isActive: true },
      populate: { path: 'category', select: 'name slug' },
    });

    res.status(200).json({
      success: true,
      wishlist: user?.wishlist || [],
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add product to wishlist
// @route   POST /api/wishlist/:productId
// @access  Private
const addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { wishlist: product._id },
    });

    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      match: { isActive: true },
      populate: { path: 'category', select: 'name slug' },
    });

    res.status(200).json({
      success: true,
      message: 'Added to wishlist',
      wishlist: user.wishlist,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove product from wishlist
// @route   DELETE /api/wishlist/:productId
// @access  Private
const removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { wishlist: productId },
    });

    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      match: { isActive: true },
      populate: { path: 'category', select: 'name slug' },
    });

    res.status(200).json({
      success: true,
      message: 'Removed from wishlist',
      wishlist: user.wishlist,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
};
