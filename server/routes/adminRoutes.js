const express = require('express');
const { body } = require('express-validator');
const {
  getDashboardStats,
  uploadImage,
  getAdminProducts,
  getAdminProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getAdminOrders,
  updateOrderStatus,
  getAdminUsers,
  getAdminUserDetails,
  toggleUserActive,
  getAdminInventory,
  updateProductStock,
  getAdminCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  getAdminReviews,
  deleteReview,
  getAdminMessages,
  updateMessageStatus,
  deleteAdminMessage,
  getAdminSubscribers,
  deleteAdminSubscriber,
} = require('../controllers/adminController');
const {
  getAdminPromotions,
  createPromotion,
  updatePromotion,
  togglePromotionActive,
  startPromotionNow,
  endPromotionNow,
  deletePromotion,
} = require('../controllers/promotionController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

// Server-side authentication & admin authorization for ALL admin routes
router.use(protect, adminOnly);

// Dashboard
router.get('/dashboard', getDashboardStats);

// Image Upload
router.post('/upload', upload.single('image'), uploadImage);

// Products
router.get('/products', getAdminProducts);
router.get('/products/:id', getAdminProductById);
router.post(
  '/products',
  [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('brand').trim().notEmpty().withMessage('Brand is required'),
    body('category').isMongoId().withMessage('Valid category is required'),
    body('SKU').trim().notEmpty().withMessage('SKU is required'),
    body('price').isFloat({ min: 0 }).withMessage('Valid price is required'),
    body('stock').isInt({ min: 0 }).withMessage('Valid stock quantity is required'),
  ],
  validate,
  createProduct
);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

// Categories
router.get('/categories', getAdminCategories);
router.post(
  '/categories',
  [body('name').trim().notEmpty().withMessage('Category name is required')],
  validate,
  createCategory
);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

// Orders
router.get('/orders', getAdminOrders);
router.put('/orders/:id/status', updateOrderStatus);

// Customers / Users
router.get('/users', getAdminUsers);
router.get('/users/:id', getAdminUserDetails);
router.put('/users/:id/toggle-active', toggleUserActive);

// Inventory
router.get('/inventory', getAdminInventory);
router.put('/inventory/:id', updateProductStock);

// Coupons
router.get('/coupons', getAdminCoupons);
router.post(
  '/coupons',
  [
    body('code').trim().notEmpty().withMessage('Coupon code is required'),
    body('discountType').isIn(['percentage', 'fixed']).withMessage('Invalid discount type'),
    body('discountValue').isFloat({ min: 1 }).withMessage('Discount value must be > 0'),
    body('expiryDate').isISO8601().withMessage('Valid expiry date is required'),
  ],
  validate,
  createCoupon
);
router.put('/coupons/:id', updateCoupon);
router.delete('/coupons/:id', deleteCoupon);

// Reviews
router.get('/reviews', getAdminReviews);
router.delete('/reviews/:id', deleteReview);

// Support Messages & Newsletter Subscribers
router.get('/messages', getAdminMessages);
router.put('/messages/:id/status', updateMessageStatus);
router.delete('/messages/:id', deleteAdminMessage);
router.get('/subscribers', getAdminSubscribers);
router.delete('/subscribers/:id', deleteAdminSubscriber);

// Promotions & Sales Management
router.get('/promotions', getAdminPromotions);
router.post(
  '/promotions',
  [
    body('title').trim().notEmpty().withMessage('Promotion title is required'),
    body('discountType').isIn(['percentage', 'fixed']).withMessage('Invalid discount type'),
    body('discountValue').isFloat({ min: 1 }).withMessage('Discount value must be > 0'),
    body('startDate').isISO8601().withMessage('Valid start date is required'),
    body('endDate').isISO8601().withMessage('Valid end date is required'),
    body('products').isArray({ min: 1 }).withMessage('Select at least one product'),
  ],
  validate,
  createPromotion
);
router.put('/promotions/:id', updatePromotion);
router.put('/promotions/:id/toggle', togglePromotionActive);
router.put('/promotions/:id/start-now', startPromotionNow);
router.put('/promotions/:id/end-now', endPromotionNow);
router.delete('/promotions/:id', deletePromotion);

module.exports = router;
