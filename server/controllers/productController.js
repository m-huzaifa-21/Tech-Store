const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { applyPromotionsToProducts } = require('../services/promotionService');
const cache = require('../utils/ttlCache');

// @desc    Get all active products with filtering, search, sorting, pagination
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      brand,
      minPrice,
      maxPrice,
      minRating,
      sort = 'newest',
      featured,
      onSale,
      page = 1,
      limit = 12,
    } = req.query;

    const filter = { isActive: true };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { brand: regex }, { description: regex }];
    }

    if (category && category.trim()) {
      if (mongoose.Types.ObjectId.isValid(category)) {
        filter.category = category;
      } else {
        const catDoc = await Category.findOne({ slug: category.toLowerCase().trim() });
        if (catDoc) {
          filter.category = catDoc._id;
        } else {
          return res.status(200).json({
            success: true,
            products: [],
            page: 1,
            pages: 0,
            total: 0,
            brands: [],
          });
        }
      }
    }

    if (brand && brand.trim()) {
      filter.brand = new RegExp(`^${brand.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }

    if (minPrice !== undefined && minPrice !== '') {
      filter.price = { ...filter.price, $gte: Number(minPrice) };
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      filter.price = { ...filter.price, $lte: Number(maxPrice) };
    }

    if (minRating !== undefined && minRating !== '') {
      filter.rating = { $gte: Number(minRating) };
    }

    if (featured === 'true') {
      filter.isFeatured = true;
    }

    if (onSale === 'true') {
      filter.discountPrice = { $ne: null, $gt: 0 };
    }

    const sortMap = {
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      newest: { createdAt: -1 },
      popular: { soldCount: -1, rating: -1 },
      rating: { rating: -1, numReviews: -1 },
    };
    const sortOption = sortMap[sort] || sortMap.newest;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [products, total, brands] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(filter),
      Product.distinct('brand', { isActive: true }),
    ]);

    const enrichedProducts = await applyPromotionsToProducts(products);

    res.status(200).json({
      success: true,
      products: enrichedProducts,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      total,
      brands: brands.sort(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get homepage product collections (best sellers, latest, offers, recommended)
// @route   GET /api/products/featured
// @access  Public
const getFeaturedCollections = async (req, res, next) => {
  try {
    const cached = cache.get('featured_collections');
    if (cached) {
      return res.status(200).json(cached);
    }

    const [bestSellers, latestArrivals, specialOffers, recommended] = await Promise.all([
      Product.find({ isActive: true })
        .populate('category', 'name slug')
        .sort({ soldCount: -1 })
        .limit(8),
      Product.find({ isActive: true })
        .populate('category', 'name slug')
        .sort({ createdAt: -1 })
        .limit(8),
      Product.find({ isActive: true, discountPrice: { $ne: null, $gt: 0 } })
        .populate('category', 'name slug')
        .sort({ createdAt: -1 })
        .limit(8),
      Product.find({ isActive: true, isFeatured: true })
        .populate('category', 'name slug')
        .sort({ rating: -1 })
        .limit(8),
    ]);

    const [enrichedBest, enrichedLatest, enrichedOffers, enrichedRec] = await Promise.all([
      applyPromotionsToProducts(bestSellers),
      applyPromotionsToProducts(latestArrivals),
      applyPromotionsToProducts(specialOffers),
      applyPromotionsToProducts(recommended),
    ]);

    const payload = {
      success: true,
      bestSellers: enrichedBest,
      latestArrivals: enrichedLatest,
      specialOffers: enrichedOffers,
      recommended: enrichedRec,
    };
    cache.set('featured_collections', payload, 20000);

    res.status(200).json(payload);
  } catch (error) {
    next(error);
  }
};

// @desc    Quick search products
// @route   GET /api/products/search
// @access  Public
const searchProducts = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) {
      return res.status(200).json({ success: true, products: [] });
    }
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const products = await Product.find({
      isActive: true,
      $or: [{ name: regex }, { brand: regex }, { SKU: regex }],
    })
      .select('name slug brand price discountPrice images stock rating')
      .limit(10);

    const enriched = await applyPromotionsToProducts(products);
    res.status(200).json({ success: true, products: enriched });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product details + related products
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id, isActive: true }
      : { slug: id.toLowerCase(), isActive: true };

    const product = await Product.findOne(query).populate('category', 'name slug');
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const relatedProducts = await Product.find({
      category: product.category._id,
      _id: { $ne: product._id },
      isActive: true,
    })
      .populate('category', 'name slug')
      .limit(4);

    const [enrichedProduct, enrichedRelated] = await Promise.all([
      applyPromotionsToProducts(product),
      applyPromotionsToProducts(relatedProducts),
    ]);

    res.status(200).json({
      success: true,
      product: enrichedProduct,
      relatedProducts: enrichedRelated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getFeaturedCollections,
  searchProducts,
  getProductById,
};
