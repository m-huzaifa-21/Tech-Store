const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Coupon = require('../models/Coupon');
const Review = require('../models/Review');
const ContactMessage = require('../models/ContactMessage');
const Newsletter = require('../models/Newsletter');

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// ==================== DASHBOARD ====================
const getDashboardStats = async (req, res, next) => {
  try {
    const range = req.query.range || '6m'; // '30d' | '90d' | '6m' | 'all'
    const now = new Date();
    let startDate = null;

    if (range === '30d') {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else if (range === '90d') {
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    } else if (range === '6m') {
      startDate = new Date(now);
      startDate.setMonth(startDate.getMonth() - 5);
      startDate.setDate(1);
      startDate.setHours(0, 0, 0, 0);
    }

    const dateMatch = startDate ? { createdAt: { $gte: startDate } } : {};
    const validOrderMatch = { ...dateMatch, orderStatus: { $ne: 'Cancelled' } };

    const [
      revenueSummaryAgg,
      totalOrders,
      deliveredOrders,
      pendingOrders,
      totalCustomers,
      totalProducts,
      lowStockCount,
      outOfStockCount,
      unreadMessages,
      totalSubscribers,
      salesTrendAgg,
      statusDistAgg,
      categoryRevenueAgg,
      topCitiesAgg,
      bestSellingProducts,
      lowStockList,
      recentOrders,
    ] = await Promise.all([
      Order.aggregate([
        { $match: validOrderMatch },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalAmount' },
            orderCount: { $sum: 1 },
            paidRevenue: {
              $sum: { $cond: [{ $eq: ['$paymentStatus', 'Paid'] }, '$totalAmount', 0] },
            },
            pendingCodRevenue: {
              $sum: { $cond: [{ $eq: ['$paymentStatus', 'Pending'] }, '$totalAmount', 0] },
            },
          },
        },
      ]),
      Order.countDocuments(dateMatch),
      Order.countDocuments({ ...dateMatch, orderStatus: 'Delivered' }),
      Order.countDocuments({ ...dateMatch, orderStatus: 'Pending' }),
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments(),
      Product.countDocuments({ stock: { $gt: 0, $lte: 5 } }),
      Product.countDocuments({ stock: 0 }),
      ContactMessage.countDocuments({ status: 'New' }),
      Newsletter.countDocuments(),
      Order.aggregate([
        { $match: validOrderMatch },
        {
          $group: {
            _id:
              range === '30d'
                ? {
                    year: { $year: '$createdAt' },
                    month: { $month: '$createdAt' },
                    day: { $dayOfMonth: '$createdAt' },
                  }
                : {
                    year: { $year: '$createdAt' },
                    month: { $month: '$createdAt' },
                  },
            revenue: { $sum: '$totalAmount' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
      ]),
      Order.aggregate([
        { $match: dateMatch },
        { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: validOrderMatch },
        { $unwind: '$items' },
        {
          $lookup: {
            from: 'products',
            localField: 'items.product',
            foreignField: '_id',
            as: 'prod',
          },
        },
        { $unwind: { path: '$prod', preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: 'categories',
            localField: 'prod.category',
            foreignField: '_id',
            as: 'cat',
          },
        },
        { $unwind: { path: '$cat', preserveNullAndEmptyArrays: true } },
        {
          $group: {
            _id: { $ifNull: ['$cat.name', 'Other'] },
            revenue: { $sum: '$items.lineTotal' },
            units: { $sum: '$items.quantity' },
          },
        },
        { $sort: { revenue: -1 } },
        { $limit: 6 },
      ]),
      Order.aggregate([
        { $match: validOrderMatch },
        {
          $group: {
            _id: { $ifNull: ['$shippingAddress.city', 'Unknown'] },
            revenue: { $sum: '$totalAmount' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { revenue: -1 } },
        { $limit: 6 },
      ]),
      Product.find({ isActive: true })
        .sort({ soldCount: -1 })
        .limit(6)
        .select('name soldCount price stock'),
      Product.find({ stock: { $lte: 5 } })
        .sort({ stock: 1 })
        .limit(5)
        .select('name SKU stock price'),
      Order.find(dateMatch)
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(6),
    ]);

    const revSummary = revenueSummaryAgg[0] || {
      totalRevenue: 0,
      orderCount: 0,
      paidRevenue: 0,
      pendingCodRevenue: 0,
    };

    const avgOrderValue =
      revSummary.orderCount > 0
        ? Math.round(revSummary.totalRevenue / revSummary.orderCount)
        : 0;
    const codCollectionRate =
      revSummary.totalRevenue > 0
        ? Math.round((revSummary.paidRevenue / revSummary.totalRevenue) * 100)
        : 0;
    const fulfillmentRate =
      totalOrders > 0 ? Math.round((deliveredOrders / totalOrders) * 100) : 0;

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlySales = salesTrendAgg.map((m) => ({
      label: m._id.day
        ? `${m._id.day} ${monthNames[m._id.month - 1]}`
        : `${monthNames[m._id.month - 1]} ${m._id.year}`,
      month: `${monthNames[m._id.month - 1]} ${m._id.year}`,
      revenue: m.revenue,
      orders: m.orders,
    }));

    const orderStatusDistribution = statusDistAgg.map((s) => ({
      status: s._id,
      count: s.count,
    }));

    const categoryRevenue = categoryRevenueAgg.map((c) => ({
      category: c._id,
      revenue: c.revenue,
      units: c.units,
    }));

    const topCities = topCitiesAgg.map((c) => ({
      city: c._id,
      revenue: c.revenue,
      orders: c.orders,
    }));

    res.status(200).json({
      success: true,
      range,
      stats: {
        totalRevenue: revSummary.totalRevenue,
        paidRevenue: revSummary.paidRevenue,
        pendingCodRevenue: revSummary.pendingCodRevenue,
        avgOrderValue,
        codCollectionRate,
        fulfillmentRate,
        totalOrders,
        deliveredOrders,
        pendingOrders,
        totalCustomers,
        totalProducts,
        lowStockProducts: lowStockCount + outOfStockCount,
        outOfStockProducts: outOfStockCount,
        unreadMessages,
        totalSubscribers,
      },
      monthlySales,
      orderStatusDistribution,
      categoryRevenue,
      topCities,
      bestSellingProducts,
      lowStockList,
      recentOrders,
    });
  } catch (error) {
    next(error);
  }
};

// ==================== UPLOAD ====================
const uploadImage = (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No image file uploaded');
  }
  const url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  res.status(201).json({
    success: true,
    url,
    filename: req.file.filename,
  });
};

// ==================== PRODUCTS ====================
const getAdminProducts = async (req, res, next) => {
  try {
    const { search, category, status, page = 1, limit = 15 } = req.query;
    const filter = {};
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { brand: regex }, { SKU: regex }];
    }
    if (category) filter.category = category;
    if (status === 'active') filter.isActive = true;
    if (status === 'inactive') filter.isActive = false;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      products,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      total,
    });
  } catch (error) {
    next(error);
  }
};

const getAdminProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name slug');
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    res.status(200).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const data = req.body;
    const slug = data.slug ? slugify(data.slug) : slugify(data.name);

    const product = await Product.create({
      name: data.name,
      slug,
      description: data.description,
      brand: data.brand,
      category: data.category,
      SKU: data.SKU.toUpperCase().trim(),
      price: Number(data.price),
      discountPrice:
        data.discountPrice !== '' && data.discountPrice !== null && data.discountPrice !== undefined
          ? Number(data.discountPrice)
          : null,
      stock: Number(data.stock || 0),
      images: Array.isArray(data.images) ? data.images : [],
      specifications: data.specifications || {},
      variants: Array.isArray(data.variants) ? data.variants : [],
      isFeatured: Boolean(data.isFeatured),
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product,
    });
  } catch (error) {
    if (error.code === 11000) {
      res.status(409);
      return next(new Error('A product with this slug or SKU already exists'));
    }
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const fields = [
      'name',
      'description',
      'brand',
      'category',
      'images',
      'specifications',
      'variants',
      'isFeatured',
      'isActive',
    ];

    fields.forEach((f) => {
      if (req.body[f] !== undefined) product[f] = req.body[f];
    });

    if (req.body.slug !== undefined) product.slug = slugify(req.body.slug);
    if (req.body.SKU !== undefined) product.SKU = req.body.SKU.toUpperCase().trim();
    if (req.body.price !== undefined) product.price = Number(req.body.price);
    if (req.body.stock !== undefined) product.stock = Number(req.body.stock);
    if (req.body.discountPrice !== undefined) {
      product.discountPrice =
        req.body.discountPrice === '' || req.body.discountPrice === null
          ? null
          : Number(req.body.discountPrice);
    }

    await product.save();
    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product,
    });
  } catch (error) {
    if (error.code === 11000) {
      res.status(409);
      return next(new Error('Duplicate slug or SKU'));
    }
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    res.status(200).json({ success: true, message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
};

// ==================== CATEGORIES ====================
const getAdminCategories = async (req, res, next) => {
  try {
    const [categories, countsAgg] = await Promise.all([
      Category.find().sort({ name: 1 }).lean(),
      Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    ]);

    const countMap = {};
    countsAgg.forEach((c) => {
      countMap[String(c._id)] = c.count;
    });

    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap[String(cat._id)] || 0,
    }));

    res.status(200).json({ success: true, categories: enriched });
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, slug, description, image, isActive } = req.body;
    const category = await Category.create({
      name: name.trim(),
      slug: slug ? slugify(slug) : slugify(name),
      description: description || '',
      image: image || '',
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });
    res.status(201).json({
      success: true,
      message: 'Category created',
      category,
    });
  } catch (error) {
    if (error.code === 11000) {
      res.status(409);
      return next(new Error('Category with this name or slug already exists'));
    }
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404);
      throw new Error('Category not found');
    }
    if (req.body.name !== undefined) category.name = req.body.name.trim();
    if (req.body.slug !== undefined) category.slug = slugify(req.body.slug);
    if (req.body.description !== undefined) category.description = req.body.description;
    if (req.body.image !== undefined) category.image = req.body.image;
    if (req.body.isActive !== undefined) category.isActive = Boolean(req.body.isActive);

    await category.save();
    res.status(200).json({ success: true, message: 'Category updated', category });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const productCount = await Product.countDocuments({ category: req.params.id });
    if (productCount > 0) {
      res.status(400);
      throw new Error(
        `Cannot delete category: ${productCount} product(s) are still assigned to it. Reassign or delete those products first.`
      );
    }

    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      res.status(404);
      throw new Error('Category not found');
    }
    res.status(200).json({ success: true, message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
};

// ==================== ORDERS ====================
const getAdminOrders = async (req, res, next) => {
  try {
    const { search, status, dateFrom, dateTo, page = 1, limit = 15 } = req.query;
    const filter = {};
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { orderNumber: regex },
        { 'shippingAddress.fullName': regex },
        { 'shippingAddress.phone': regex },
      ];
    }
    if (status) filter.orderStatus = status;
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('user', 'name email phone')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Order.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      orders,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      total,
    });
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus, note } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    const prevStatus = order.orderStatus;

    if (orderStatus && orderStatus !== prevStatus) {
      order.orderStatus = orderStatus;
      order.statusHistory.push({
        status: orderStatus,
        note: note || `Status updated to ${orderStatus} by admin`,
        updatedBy: req.user._id,
      });

      // Restore stock if admin transitions a non-cancelled order to Cancelled
      if (orderStatus === 'Cancelled' && prevStatus !== 'Cancelled') {
        for (const item of order.items) {
          await Product.findByIdAndUpdate(item.product, {
            $inc: { stock: item.quantity, soldCount: -item.quantity },
          });
        }
      }
    }

    if (paymentStatus && ['Pending', 'Paid', 'Refunded'].includes(paymentStatus)) {
      order.paymentStatus = paymentStatus;
    }

    await order.save();
    res.status(200).json({
      success: true,
      message: 'Order updated successfully',
      order,
    });
  } catch (error) {
    next(error);
  }
};

// ==================== USERS / CUSTOMERS ====================
const getAdminUsers = async (req, res, next) => {
  try {
    const { search } = req.query;
    const filter = {};
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.status(200).json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

const getAdminUserDetails = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, user, orders });
  } catch (error) {
    next(error);
  }
};

const toggleUserActive = async (req, res, next) => {
  try {
    const targetUser = await User.findById(req.params.id).select('-password');
    if (!targetUser) {
      res.status(404);
      throw new Error('User not found');
    }

    if (targetUser._id.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot deactivate your own administrator account');
    }

    if (targetUser.role === 'admin' && targetUser.isActive) {
      const activeAdmins = await User.countDocuments({ role: 'admin', isActive: true });
      if (activeAdmins <= 1) {
        res.status(400);
        throw new Error('Cannot deactivate the last active administrator');
      }
    }

    targetUser.isActive = !targetUser.isActive;
    await targetUser.save();

    res.status(200).json({
      success: true,
      message: `User account ${targetUser.isActive ? 'activated' : 'deactivated'}`,
      user: targetUser,
    });
  } catch (error) {
    next(error);
  }
};

// ==================== INVENTORY ====================
const getAdminInventory = async (req, res, next) => {
  try {
    const { search, stockFilter } = req.query;
    const filter = {};
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { SKU: regex }, { brand: regex }];
    }
    if (stockFilter === 'out') filter.stock = 0;
    if (stockFilter === 'low') filter.stock = { $gt: 0, $lte: 5 };

    const products = await Product.find(filter)
      .populate('category', 'name')
      .select('name SKU brand category stock price isActive')
      .sort({ stock: 1 });

    res.status(200).json({ success: true, products });
  } catch (error) {
    next(error);
  }
};

const updateProductStock = async (req, res, next) => {
  try {
    const stock = parseInt(req.body.stock, 10);
    if (Number.isNaN(stock) || stock < 0) {
      res.status(400);
      throw new Error('Stock must be a non-negative integer');
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: { stock } },
      { returnDocument: 'after' }
    ).select('name SKU stock');

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    res.status(200).json({
      success: true,
      message: `Stock updated to ${stock}`,
      product,
    });
  } catch (error) {
    next(error);
  }
};

// ==================== COUPONS ====================
const getAdminCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, coupons });
  } catch (error) {
    next(error);
  }
};

const createCoupon = async (req, res, next) => {
  try {
    const {
      code,
      discountType,
      discountValue,
      minimumOrderAmount,
      maximumDiscount,
      expiryDate,
      usageLimit,
      isActive,
    } = req.body;

    const coupon = await Coupon.create({
      code: code.toUpperCase().trim(),
      discountType,
      discountValue: Number(discountValue),
      minimumOrderAmount: Number(minimumOrderAmount || 0),
      maximumDiscount:
        maximumDiscount !== '' && maximumDiscount !== null && maximumDiscount !== undefined
          ? Number(maximumDiscount)
          : null,
      expiryDate: new Date(expiryDate),
      usageLimit:
        usageLimit !== '' && usageLimit !== null && usageLimit !== undefined
          ? Number(usageLimit)
          : null,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    res.status(201).json({ success: true, message: 'Coupon created', coupon });
  } catch (error) {
    if (error.code === 11000) {
      res.status(409);
      return next(new Error('A coupon with this code already exists'));
    }
    next(error);
  }
};

const updateCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      res.status(404);
      throw new Error('Coupon not found');
    }

    const fields = ['discountType', 'isActive'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) coupon[f] = req.body[f];
    });
    if (req.body.code !== undefined) coupon.code = req.body.code.toUpperCase().trim();
    if (req.body.discountValue !== undefined) coupon.discountValue = Number(req.body.discountValue);
    if (req.body.minimumOrderAmount !== undefined)
      coupon.minimumOrderAmount = Number(req.body.minimumOrderAmount);
    if (req.body.maximumDiscount !== undefined)
      coupon.maximumDiscount =
        req.body.maximumDiscount === '' || req.body.maximumDiscount === null
          ? null
          : Number(req.body.maximumDiscount);
    if (req.body.usageLimit !== undefined)
      coupon.usageLimit =
        req.body.usageLimit === '' || req.body.usageLimit === null
          ? null
          : Number(req.body.usageLimit);
    if (req.body.expiryDate !== undefined) coupon.expiryDate = new Date(req.body.expiryDate);

    await coupon.save();
    res.status(200).json({ success: true, message: 'Coupon updated', coupon });
  } catch (error) {
    next(error);
  }
};

const deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) {
      res.status(404);
      throw new Error('Coupon not found');
    }
    res.status(200).json({ success: true, message: 'Coupon deleted' });
  } catch (error) {
    next(error);
  }
};

// ==================== REVIEWS ====================
const getAdminReviews = async (req, res, next) => {
  try {
    const { productId, search } = req.query;
    const filter = {};
    if (productId) filter.product = productId;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { comment: regex }];
    }

    const reviews = await Review.find(filter)
      .populate('user', 'name email')
      .populate('product', 'name SKU')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, reviews });
  } catch (error) {
    next(error);
  }
};

const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) {
      res.status(404);
      throw new Error('Review not found');
    }

    // Recalculate product rating
    const stats = await Review.aggregate([
      { $match: { product: review.product } },
      { $group: { _id: '$product', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);

    await Product.findByIdAndUpdate(review.product, {
      rating: stats[0] ? Number(stats[0].avgRating.toFixed(1)) : 0,
      numReviews: stats[0] ? stats[0].count : 0,
    });

    res.status(200).json({ success: true, message: 'Review removed' });
  } catch (error) {
    next(error);
  }
};

// ==================== CONTACT MESSAGES & NEWSLETTER ====================
const getAdminMessages = async (req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, messages });
  } catch (error) {
    next(error);
  }
};

const updateMessageStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['New', 'Read', 'Resolved'].includes(status)) {
      res.status(400);
      throw new Error('Invalid message status');
    }
    const message = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { returnDocument: 'after' }
    );
    if (!message) {
      res.status(404);
      throw new Error('Message not found');
    }
    res.status(200).json({ success: true, message: 'Status updated', data: message });
  } catch (error) {
    next(error);
  }
};

const deleteAdminMessage = async (req, res, next) => {
  try {
    const message = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!message) {
      res.status(404);
      throw new Error('Message not found');
    }
    res.status(200).json({ success: true, message: 'Message deleted' });
  } catch (error) {
    next(error);
  }
};

const getAdminSubscribers = async (req, res, next) => {
  try {
    const subscribers = await Newsletter.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, subscribers });
  } catch (error) {
    next(error);
  }
};

const deleteAdminSubscriber = async (req, res, next) => {
  try {
    const sub = await Newsletter.findByIdAndDelete(req.params.id);
    if (!sub) {
      res.status(404);
      throw new Error('Subscriber not found');
    }
    res.status(200).json({ success: true, message: 'Subscriber removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
