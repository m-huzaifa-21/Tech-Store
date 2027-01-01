const Promotion = require('../models/Promotion');
const cache = require('../utils/ttlCache');

const getPromotionStatus = (promo, now = new Date()) => {
  if (!promo.isActive) return 'Inactive';
  if (new Date(promo.startDate) > now) return 'Scheduled';
  if (new Date(promo.endDate) < now) return 'Expired';
  return 'Active';
};

const calculatePromoPrice = (originalPrice, promo) => {
  const base = Number(originalPrice || 0);
  if (!promo || base <= 0) return null;

  let discounted;
  if (promo.discountType === 'percentage') {
    const pct = Math.min(95, Math.max(1, Number(promo.discountValue)));
    discounted = Math.round(base * (1 - pct / 100));
  } else {
    discounted = Math.round(base - Number(promo.discountValue));
  }

  // Never allow negative or zero price, or price >= originalPrice
  if (discounted <= 0 || discounted >= base) {
    return null;
  }
  return discounted;
};

/**
 * Returns a Map<productIdString, activePromotionDoc> for all currently active promotions.
 */
const getActivePromotionMap = async (productIds = null) => {
  let allActivePromos = cache.get('active_promotions_list');
  if (!allActivePromos) {
    const now = new Date();
    allActivePromos = await Promotion.find({
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
    })
      .sort({ createdAt: -1 })
      .lean();
    cache.set('active_promotions_list', allActivePromos, 15000);
  }

  const filterSet =
    Array.isArray(productIds) && productIds.length > 0
      ? new Set(productIds.map(String))
      : null;

  const map = new Map();
  for (const promo of allActivePromos) {
    for (const pid of promo.products || []) {
      const key = String(pid);
      if (filterSet && !filterSet.has(key)) continue;
      if (!map.has(key)) {
        map.set(key, promo);
      }
    }
  }
  return map;
};

const invalidatePromotionCache = () => {
  cache.invalidate('active_promotions_list');
  cache.invalidate('featured_collections');
  cache.invalidate('public_active_promotions');
};

/**
 * Enriches product object(s) with dynamic server-calculated promotion pricing
 * without mutating the stored original product document in MongoDB.
 */
const applyPromotionsToProducts = async (products) => {
  if (!products) return products;
  const isArray = Array.isArray(products);
  const list = isArray ? products : [products];
  if (list.length === 0) return isArray ? [] : null;

  const ids = list.map((p) => p._id);
  const promoMap = await getActivePromotionMap(ids);

  const enriched = list.map((p) => {
    const obj = typeof p.toObject === 'function' ? p.toObject({ flattenMaps: true }) : { ...p };
    const promo = promoMap.get(String(obj._id));
    if (promo) {
      const promoPrice = calculatePromoPrice(obj.price, promo);
      if (promoPrice !== null) {
        obj.discountPrice = promoPrice;
        obj.activePromotion = {
          _id: promo._id,
          title: promo.title,
          badgeLabel: promo.badgeLabel,
          discountType: promo.discountType,
          discountValue: promo.discountValue,
          endDate: promo.endDate,
        };
      }
    }
    return obj;
  });

  return isArray ? enriched : enriched[0];
};

const getEffectivePriceWithPromo = (product, promoMap) => {
  const promo = promoMap?.get(String(product._id));
  if (promo) {
    const promoPrice = calculatePromoPrice(product.price, promo);
    if (promoPrice !== null) return promoPrice;
  }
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

const checkProductConflicts = async (productIds, startDate, endDate, excludePromoId = null) => {
  const query = {
    isActive: true,
    products: { $in: productIds },
    startDate: { $lte: new Date(endDate) },
    endDate: { $gte: new Date(startDate) },
  };
  if (excludePromoId) {
    query._id = { $ne: excludePromoId };
  }

  return Promotion.findOne(query).select('title startDate endDate');
};

module.exports = {
  getPromotionStatus,
  calculatePromoPrice,
  getActivePromotionMap,
  invalidatePromotionCache,
  applyPromotionsToProducts,
  getEffectivePriceWithPromo,
  checkProductConflicts,
};
