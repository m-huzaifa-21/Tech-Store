const Cart = require('../models/Cart');
const Product = require('../models/Product');
const {
  getActivePromotionMap,
  getEffectivePriceWithPromo,
} = require('../services/promotionService');

const FREE_SHIPPING_THRESHOLD = 50000;
const FLAT_SHIPPING_COST = 500;

const getEffectivePrice = (product) => {
  if (
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
  ) {
    return product.discountPrice;
  }
  return product.price;
};

const formatCartResponse = async (cartDoc) => {
  if (!cartDoc) {
    return {
      items: [],
      itemCount: 0,
      subtotal: 0,
      productSavings: 0,
      shippingCost: 0,
      totalAmount: 0,
    };
  }

  await cartDoc.populate({
    path: 'items.product',
    select: 'name slug brand price discountPrice images stock SKU isActive',
  });

  // Filter out deleted or deactivated products
  const validItems = cartDoc.items.filter(
    (item) => item.product && item.product.isActive
  );

  let changed = validItems.length !== cartDoc.items.length;

  const productIds = validItems.map((i) => i.product._id);
  const promoMap = await getActivePromotionMap(productIds);

  const formattedItems = [];
  let subtotal = 0;
  let productSavings = 0;
  let itemCount = 0;

  for (const item of validItems) {
    const product = item.product;
    let qty = item.quantity;

    if (product.stock <= 0) {
      changed = true;
      continue;
    }

    if (qty > product.stock) {
      qty = product.stock;
      item.quantity = qty;
      changed = true;
    }

    const unitPrice = getEffectivePriceWithPromo(product, promoMap);
    const lineTotal = Number((unitPrice * qty).toFixed(2));
    const lineSavings = Number(((product.price - unitPrice) * qty).toFixed(2));

    subtotal += lineTotal;
    productSavings += lineSavings;
    itemCount += qty;

    formattedItems.push({
      _id: item._id,
      product: {
        _id: product._id,
        name: product.name,
        slug: product.slug,
        brand: product.brand,
        SKU: product.SKU,
        price: product.price,
        discountPrice: product.discountPrice,
        unitPrice,
        images: product.images,
        stock: product.stock,
      },
      quantity: qty,
      selectedVariants: item.selectedVariants
        ? Object.fromEntries(item.selectedVariants)
        : {},
      lineTotal,
    });
  }

  if (changed) {
    cartDoc.items = validItems.filter((item) => item.product.stock > 0);
    await cartDoc.save();
  }

  subtotal = Number(subtotal.toFixed(2));
  productSavings = Number(productSavings.toFixed(2));
  const shippingCost =
    subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_COST;
  const totalAmount = Number((subtotal + shippingCost).toFixed(2));

  return {
    items: formattedItems,
    itemCount,
    subtotal,
    productSavings,
    shippingCost,
    totalAmount,
  };
};

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    const formatted = await formatCartResponse(cart);
    res.status(200).json({ success: true, cart: formatted });
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1, selectedVariants = {} } = req.body;
    const qty = Math.max(1, parseInt(quantity, 10) || 1);

    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) {
      res.status(404);
      throw new Error('Product not found or unavailable');
    }

    if (product.stock < 1) {
      res.status(400);
      throw new Error('This product is currently out of stock');
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (existingIndex > -1) {
      const newQty = cart.items[existingIndex].quantity + qty;
      if (newQty > product.stock) {
        res.status(400);
        throw new Error(`Only ${product.stock} unit(s) available in stock`);
      }
      cart.items[existingIndex].quantity = newQty;
      if (selectedVariants && Object.keys(selectedVariants).length > 0) {
        cart.items[existingIndex].selectedVariants = selectedVariants;
      }
    } else {
      if (qty > product.stock) {
        res.status(400);
        throw new Error(`Only ${product.stock} unit(s) available in stock`);
      }
      cart.items.push({
        product: product._id,
        quantity: qty,
        selectedVariants: selectedVariants || {},
      });
    }

    await cart.save();
    const formatted = await formatCartResponse(cart);
    res.status(200).json({
      success: true,
      message: 'Added to cart',
      cart: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Merge guest cart items into authenticated user's cart
// @route   POST /api/cart/merge
// @access  Private
const mergeCart = async (req, res, next) => {
  try {
    const { items = [] } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      const existingCart = await Cart.findOne({ user: req.user._id });
      const formatted = await formatCartResponse(existingCart);
      return res.status(200).json({ success: true, cart: formatted });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    for (const guestItem of items) {
      const productId = guestItem.productId || guestItem.product?._id;
      const qty = Math.max(1, parseInt(guestItem.quantity, 10) || 1);
      if (!productId) continue;

      const product = await Product.findOne({ _id: productId, isActive: true });
      if (!product || product.stock < 1) continue;

      const idx = cart.items.findIndex((i) => i.product.toString() === String(productId));
      if (idx > -1) {
        cart.items[idx].quantity = Math.min(product.stock, cart.items[idx].quantity + qty);
      } else {
        cart.items.push({
          product: product._id,
          quantity: Math.min(product.stock, qty),
          selectedVariants: guestItem.selectedVariants || {},
        });
      }
    }

    await cart.save();
    const formatted = await formatCartResponse(cart);
    res.status(200).json({
      success: true,
      message: 'Cart synced',
      cart: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:productId
// @access  Private
const updateCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const qty = parseInt(req.body.quantity, 10);

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }

    const idx = cart.items.findIndex((item) => item.product.toString() === productId);
    if (idx === -1) {
      res.status(404);
      throw new Error('Item not found in cart');
    }

    if (Number.isNaN(qty) || qty <= 0) {
      cart.items.splice(idx, 1);
    } else {
      const product = await Product.findById(productId);
      if (!product || !product.isActive) {
        cart.items.splice(idx, 1);
      } else if (qty > product.stock) {
        res.status(400);
        throw new Error(`Only ${product.stock} unit(s) available in stock`);
      } else {
        cart.items[idx].quantity = qty;
      }
    }

    await cart.save();
    const formatted = await formatCartResponse(cart);
    res.status(200).json({
      success: true,
      message: 'Cart updated',
      cart: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove single item from cart
// @route   DELETE /api/cart/:productId
// @access  Private
const removeCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(200).json({
        success: true,
        cart: await formatCartResponse(null),
      });
    }

    cart.items = cart.items.filter((item) => item.product.toString() !== productId);
    await cart.save();

    const formatted = await formatCartResponse(cart);
    res.status(200).json({
      success: true,
      message: 'Item removed from cart',
      cart: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear entire cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    res.status(200).json({
      success: true,
      message: 'Cart cleared',
      cart: await formatCartResponse(null),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  mergeCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  FREE_SHIPPING_THRESHOLD,
  FLAT_SHIPPING_COST,
  getEffectivePrice,
};
