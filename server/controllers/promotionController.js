const Promotion = require('../models/Promotion');
const Product = require('../models/Product');
const {
  getPromotionStatus,
  checkProductConflicts,
  invalidatePromotionCache,
} = require('../services/promotionService');
const cache = require('../utils/ttlCache');

// @desc    Public: Get currently active promotions for storefront banners
// @route   GET /api/promotions/active
// @access  Public
const getActivePromotions = async (req, res, next) => {
  try {
    let promotions = cache.get('public_active_promotions');
    if (!promotions) {
      const now = new Date();
      promotions = await Promotion.find({
        isActive: true,
        startDate: { $lte: now },
        endDate: { $gte: now },
      })
        .populate('products', 'name slug price discountPrice images brand stock')
        .sort({ createdAt: -1 })
        .lean();
      cache.set('public_active_promotions', promotions, 15000);
    }

    res.status(200).json({
      success: true,
      count: promotions.length,
      promotions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin: Get all promotions with computed status & filters
// @route   GET /api/admin/promotions
// @access  Private/Admin
const getAdminPromotions = async (req, res, next) => {
  try {
    const { search, status, discountType } = req.query;
    const filter = {};
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { badgeLabel: regex }];
    }
    if (discountType && ['percentage', 'fixed'].includes(discountType)) {
      filter.discountType = discountType;
    }

    const docs = await Promotion.find(filter)
      .populate('products', 'name SKU price brand')
      .sort({ createdAt: -1 })
      .lean();

    const now = new Date();
    let promotions = docs.map((p) => ({
      ...p,
      computedStatus: getPromotionStatus(p, now),
    }));

    if (status && ['Active', 'Scheduled', 'Expired', 'Inactive'].includes(status)) {
      promotions = promotions.filter((p) => p.computedStatus === status);
    }

    res.status(200).json({
      success: true,
      count: promotions.length,
      promotions,
    });
  } catch (error) {
    next(error);
  }
};

const validatePromotionPayload = async ({
  discountType,
  discountValue,
  products,
  startDate,
  endDate,
  isActive,
  excludeId = null,
}) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new Error('Valid start and end dates are required');
  }
  if (end <= start) {
    throw new Error('Promotion end date must be after the start date');
  }

  const val = Number(discountValue);
  if (Number.isNaN(val) || val <= 0) {
    throw new Error('Discount value must be greater than 0');
  }
  if (discountType === 'percentage' && val > 95) {
    throw new Error('Percentage discount cannot exceed 95%');
  }

  if (!Array.isArray(products) || products.length === 0) {
    throw new Error('Please select at least one product for this promotion');
  }

  const productDocs = await Product.find({ _id: { $in: products } }).select('name price');
  if (productDocs.length !== products.length) {
    throw new Error('One or more selected products do not exist');
  }

  if (discountType === 'fixed') {
    const invalidProd = productDocs.find((p) => p.price - val <= 0);
    if (invalidProd) {
      throw new Error(
        `Fixed discount (Rs. ${val}) would make "${invalidProd.name}" (Rs. ${invalidProd.price}) zero or negative`
      );
    }
  }

  if (isActive !== false) {
    const conflict = await checkProductConflicts(products, start, end, excludeId);
    if (conflict) {
      throw new Error(
        `Conflicting active promotion "${conflict.title}" already covers one of the selected products during this date range`
      );
    }
  }
};

// @desc    Admin: Create promotion
// @route   POST /api/admin/promotions
// @access  Private/Admin
const createPromotion = async (req, res, next) => {
  try {
    const {
      title,
      description,
      badgeLabel,
      discountType,
      discountValue,
      products,
      bannerImage,
      showOnHomepage,
      startDate,
      endDate,
      isActive,
    } = req.body;

    try {
      await validatePromotionPayload({
        discountType,
        discountValue,
        products,
        startDate,
        endDate,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
      });
    } catch (err) {
      res.status(400);
      throw err;
    }

    const promotion = await Promotion.create({
      title: title.trim(),
      description: (description || '').trim(),
      badgeLabel: badgeLabel || 'SALE',
      discountType,
      discountValue: Number(discountValue),
      products,
      bannerImage: bannerImage || '',
      showOnHomepage: showOnHomepage !== undefined ? Boolean(showOnHomepage) : true,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    invalidatePromotionCache();

    res.status(201).json({
      success: true,
      message: 'Promotion created successfully',
      promotion: {
        ...promotion.toObject(),
        computedStatus: getPromotionStatus(promotion),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin: Update promotion
// @route   PUT /api/admin/promotions/:id
// @access  Private/Admin
const updatePromotion = async (req, res, next) => {
  try {
    const promo = await Promotion.findById(req.params.id);
    if (!promo) {
      res.status(404);
      throw new Error('Promotion not found');
    }

    const merged = {
      discountType: req.body.discountType ?? promo.discountType,
      discountValue: req.body.discountValue ?? promo.discountValue,
      products: req.body.products ?? promo.products.map(String),
      startDate: req.body.startDate ?? promo.startDate,
      endDate: req.body.endDate ?? promo.endDate,
      isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : promo.isActive,
      excludeId: promo._id,
    };

    try {
      await validatePromotionPayload(merged);
    } catch (err) {
      res.status(400);
      throw err;
    }

    if (req.body.title !== undefined) promo.title = req.body.title.trim();
    if (req.body.description !== undefined) promo.description = req.body.description.trim();
    if (req.body.badgeLabel !== undefined) promo.badgeLabel = req.body.badgeLabel;
    promo.discountType = merged.discountType;
    promo.discountValue = Number(merged.discountValue);
    promo.products = merged.products;
    if (req.body.bannerImage !== undefined) promo.bannerImage = req.body.bannerImage;
    if (req.body.showOnHomepage !== undefined) promo.showOnHomepage = Boolean(req.body.showOnHomepage);
    promo.startDate = new Date(merged.startDate);
    promo.endDate = new Date(merged.endDate);
    promo.isActive = merged.isActive;

    await promo.save();
    invalidatePromotionCache();

    res.status(200).json({
      success: true,
      message: 'Promotion updated successfully',
      promotion: {
        ...promo.toObject(),
        computedStatus: getPromotionStatus(promo),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin: Toggle active / inactive
// @route   PUT /api/admin/promotions/:id/toggle
// @access  Private/Admin
const togglePromotionActive = async (req, res, next) => {
  try {
    const promo = await Promotion.findById(req.params.id);
    if (!promo) {
      res.status(404);
      throw new Error('Promotion not found');
    }

    const nextActive = !promo.isActive;
    if (nextActive) {
      const conflict = await checkProductConflicts(
        promo.products,
        promo.startDate,
        promo.endDate,
        promo._id
      );
      if (conflict) {
        res.status(400);
        throw new Error(
          `Cannot activate: conflicts with active promotion "${conflict.title}"`
        );
      }
    }

    promo.isActive = nextActive;
    await promo.save();
    invalidatePromotionCache();

    res.status(200).json({
      success: true,
      message: `Promotion ${promo.isActive ? 'activated' : 'deactivated'}`,
      promotion: {
        ...promo.toObject(),
        computedStatus: getPromotionStatus(promo),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin: Start promotion immediately
// @route   PUT /api/admin/promotions/:id/start-now
// @access  Private/Admin
const startPromotionNow = async (req, res, next) => {
  try {
    const promo = await Promotion.findById(req.params.id);
    if (!promo) {
      res.status(404);
      throw new Error('Promotion not found');
    }

    const now = new Date();
    const endDate = new Date(promo.endDate) <= now
      ? new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
      : promo.endDate;

    const conflict = await checkProductConflicts(promo.products, now, endDate, promo._id);
    if (conflict) {
      res.status(400);
      throw new Error(`Cannot start: conflicts with active promotion "${conflict.title}"`);
    }

    promo.startDate = now;
    promo.endDate = endDate;
    promo.isActive = true;
    await promo.save();
    invalidatePromotionCache();

    res.status(200).json({
      success: true,
      message: 'Promotion started immediately',
      promotion: {
        ...promo.toObject(),
        computedStatus: getPromotionStatus(promo),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin: End promotion immediately
// @route   PUT /api/admin/promotions/:id/end-now
// @access  Private/Admin
const endPromotionNow = async (req, res, next) => {
  try {
    const promo = await Promotion.findById(req.params.id);
    if (!promo) {
      res.status(404);
      throw new Error('Promotion not found');
    }

    promo.endDate = new Date();
    promo.isActive = false;
    await promo.save();
    invalidatePromotionCache();

    res.status(200).json({
      success: true,
      message: 'Promotion ended and products reverted to original prices',
      promotion: {
        ...promo.toObject(),
        computedStatus: getPromotionStatus(promo),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin: Delete promotion
// @route   DELETE /api/admin/promotions/:id
// @access  Private/Admin
const deletePromotion = async (req, res, next) => {
  try {
    const promo = await Promotion.findByIdAndDelete(req.params.id);
    if (!promo) {
      res.status(404);
      throw new Error('Promotion not found');
    }
    invalidatePromotionCache();
    res.status(200).json({ success: true, message: 'Promotion deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getActivePromotions,
  getAdminPromotions,
  createPromotion,
  updatePromotion,
  togglePromotionActive,
  startPromotionNow,
  endPromotionNow,
  deletePromotion,
};
