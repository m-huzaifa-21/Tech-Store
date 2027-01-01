const crypto = require('crypto');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const {
  FREE_SHIPPING_THRESHOLD,
  FLAT_SHIPPING_COST,
} = require('./cartController');
const {
  getActivePromotionMap,
  getEffectivePriceWithPromo,
} = require('../services/promotionService');

const generateOrderNumber = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `TS-${y}${m}${d}-${rand}`;
};

const evaluateCoupon = async (code, subtotal) => {
  if (!code || !code.trim()) {
    return { coupon: null, discount: 0 };
  }

  const normalized = code.trim().toUpperCase();
  const coupon = await Coupon.findOne({ code: normalized });

  if (!coupon || !coupon.isActive) {
    throw new Error('Invalid or inactive coupon code');
  }
  if (new Date(coupon.expiryDate) < new Date()) {
    throw new Error('This coupon has expired');
  }
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    throw new Error('This coupon has reached its usage limit');
  }
  if (subtotal < coupon.minimumOrderAmount) {
    throw new Error(
      `Minimum order amount of Rs. ${coupon.minimumOrderAmount.toLocaleString()} required for this coupon`
    );
  }

  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = Math.round((subtotal * coupon.discountValue) / 100);
    if (coupon.maximumDiscount !== null && discount > coupon.maximumDiscount) {
      discount = coupon.maximumDiscount;
    }
  } else {
    discount = coupon.discountValue;
  }

  discount = Math.min(discount, subtotal);
  return { coupon, discount };
};

// @desc    Validate coupon against current user's cart
// @route   POST /api/orders/validate-coupon
// @access  Private
const validateCoupon = async (req, res, next) => {
  try {
    const { code } = req.body;
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

    if (!cart || cart.items.length === 0) {
      res.status(400);
      throw new Error('Your cart is empty');
    }

    const validProductIds = cart.items
      .filter((i) => i.product && i.product.isActive)
      .map((i) => i.product._id);
    const promoMap = await getActivePromotionMap(validProductIds);

    let subtotal = 0;
    for (const item of cart.items) {
      if (item.product && item.product.isActive) {
        subtotal += getEffectivePriceWithPromo(item.product, promoMap) * item.quantity;
      }
    }

    let result;
    try {
      result = await evaluateCoupon(code, subtotal);
    } catch (err) {
      res.status(400);
      throw err;
    }

    res.status(200).json({
      success: true,
      message: `Coupon ${result.coupon.code} applied!`,
      coupon: {
        code: result.coupon.code,
        discountType: result.coupon.discountType,
        discountValue: result.coupon.discountValue,
      },
      discount: result.discount,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Place a new COD order with atomic stock validation & decrement
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res, next) => {
  const reservedItems = [];
  let reservedCouponId = null;

  try {
    const { shippingAddress, couponCode } = req.body;

    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      res.status(400);
      throw new Error('Your cart is empty');
    }

    const orderItems = [];
    let subtotal = 0;

    const cartProductIds = cart.items
      .filter((i) => i.product)
      .map((i) => i.product._id);
    const promoMap = await getActivePromotionMap(cartProductIds);

    // 1. Validate & atomically reserve stock for every cart item
    for (const item of cart.items) {
      const product = item.product;
      if (!product || !product.isActive) {
        res.status(400);
        throw new Error('One or more items in your cart are no longer available');
      }

      const updatedProduct = await Product.findOneAndUpdate(
        { _id: product._id, isActive: true, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity, soldCount: item.quantity } },
        { returnDocument: 'after' }
      );

      if (!updatedProduct) {
        res.status(400);
        throw new Error(
          `Insufficient stock for "${product.name}". Only ${product.stock} unit(s) available.`
        );
      }

      reservedItems.push({ productId: product._id, quantity: item.quantity });

      const unitPrice = getEffectivePriceWithPromo(updatedProduct, promoMap);
      const lineTotal = Math.round(unitPrice * item.quantity);
      subtotal += lineTotal;

      orderItems.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        SKU: updatedProduct.SKU,
        image: updatedProduct.images?.[0]?.url || '',
        unitPrice,
        quantity: item.quantity,
        selectedVariants: item.selectedVariants || {},
        lineTotal,
      });
    }

    // 2. Validate & atomically reserve coupon usage slot if provided
    let discount = 0;
    let appliedCoupon = null;
    if (couponCode && couponCode.trim()) {
      try {
        const evalRes = await evaluateCoupon(couponCode, subtotal);
        const atomicCoupon = await Coupon.findOneAndUpdate(
          {
            _id: evalRes.coupon._id,
            isActive: true,
            $or: [
              { usageLimit: null },
              { $expr: { $lt: ['$usedCount', '$usageLimit'] } },
            ],
          },
          { $inc: { usedCount: 1 } },
          { returnDocument: 'after' }
        );
        if (!atomicCoupon) {
          throw new Error('This coupon has reached its usage limit');
        }
        reservedCouponId = atomicCoupon._id;
        appliedCoupon = atomicCoupon;
        discount = evalRes.discount;
      } catch (err) {
        res.status(400);
        throw err;
      }
    }

    const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_COST;
    const totalAmount = Math.max(0, subtotal - discount + shippingCost);

    // 3. Create immutable Order document
    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user._id,
      items: orderItems,
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        email: shippingAddress.email.trim(),
        phone: shippingAddress.phone.trim(),
        address: shippingAddress.address.trim(),
        city: shippingAddress.city.trim(),
        area: (shippingAddress.area || '').trim(),
        postalCode: shippingAddress.postalCode.trim(),
        deliveryInstructions: (shippingAddress.deliveryInstructions || '').trim(),
      },
      subtotal,
      discount,
      couponCode: appliedCoupon ? appliedCoupon.code : null,
      shippingCost,
      totalAmount,
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      orderStatus: 'Pending',
      statusHistory: [
        {
          status: 'Pending',
          note: 'Order placed via Cash on Delivery (COD)',
          updatedBy: req.user._id,
        },
      ],
    });

    // 4. Clear customer's cart
    cart.items = [];
    await cart.save();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order,
    });
  } catch (error) {
    // Rollback any already-reserved stock & coupon slot if checkout failed partway
    if (reservedCouponId) {
      await Coupon.findByIdAndUpdate(reservedCouponId, {
        $inc: { usedCount: -1 },
      }).catch(() => {});
    }
    for (const reserved of reservedItems) {
      await Product.findByIdAndUpdate(reserved.productId, {
        $inc: { stock: reserved.quantity, soldCount: -reserved.quantity },
      }).catch(() => {});
    }
    next(error);
  }
};

// @desc    Get authenticated user's orders
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order by ID (owner or admin)
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email phone');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (
      order.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      res.status(403);
      throw new Error('Not authorized to view this order');
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel an eligible order (Pending or Confirmed) and restore stock
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (
      order.user.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      res.status(403);
      throw new Error('Not authorized to cancel this order');
    }

    const cancellableStatuses = ['Pending', 'Confirmed'];
    if (!cancellableStatuses.includes(order.orderStatus)) {
      res.status(400);
      throw new Error(
        `Orders in "${order.orderStatus}" status can no longer be cancelled`
      );
    }

    order.orderStatus = 'Cancelled';
    order.statusHistory.push({
      status: 'Cancelled',
      note: req.body.reason || 'Cancelled by customer',
      updatedBy: req.user._id,
    });

    await order.save();

    // Restore stock for cancelled items
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, soldCount: -item.quantity },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Order cancelled and inventory restored',
      order,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  validateCoupon,
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
};
