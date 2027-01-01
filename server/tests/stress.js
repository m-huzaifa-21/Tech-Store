require('dotenv').config();
const mongoose = require('mongoose');
const app = require('../app');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Coupon = require('../models/Coupon');

const percentile = (arr, p) => {
  if (!arr.length) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
};

const timedFetch = async (url, options = {}) => {
  const start = performance.now();
  const res = await fetch(url, options);
  const ms = performance.now() - start;
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  const setCookie = res.headers.get('set-cookie');
  const tokenMatch = setCookie ? setCookie.match(/token=[^;]+/) : null;
  return { status: res.status, ms, data, cookie: tokenMatch ? tokenMatch[0] : null };
};

const runStressTests = async () => {
  await connectDB();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const cleanupUserIds = [];
  const cleanupOrderIds = [];
  let testProductId = null;
  let testCouponId = null;

  try {
    console.log('\n======================================================');
    console.log(' TECHSTORE PRODUCTION STRESS & CONCURRENCY BENCHMARK');
    console.log('======================================================\n');

    // --------------------------------------------------------
    // SCENARIO 1: Flash Sale Traffic Spike (150 concurrent reads)
    // --------------------------------------------------------
    const readEndpoints = [
      '/api/products?page=1&limit=12',
      '/api/products/featured',
      '/api/categories',
      '/api/promotions/active',
      '/api/products/search?q=apple',
    ];
    const TOTAL_READS = 150;
    const readStart = performance.now();
    const readResults = await Promise.all(
      Array.from({ length: TOTAL_READS }, (_, i) =>
        timedFetch(`${baseUrl}${readEndpoints[i % readEndpoints.length]}`)
      )
    );
    const readTotalMs = performance.now() - readStart;
    const readLatencies = readResults.map((r) => r.ms);
    const readSuccess = readResults.filter((r) => r.status === 200).length;
    const readErrors = TOTAL_READS - readSuccess;

    console.log('1. FLASH SALE READ SPIKE (150 concurrent requests across 5 endpoints)');
    console.log(`   Success: ${readSuccess}/${TOTAL_READS} (Errors: ${readErrors})`);
    console.log(`   Total Wall Time: ${readTotalMs.toFixed(0)} ms | Throughput: ${(TOTAL_READS / (readTotalMs / 1000)).toFixed(1)} req/s`);
    console.log(
      `   Latency -> p50: ${percentile(readLatencies, 50).toFixed(1)}ms | p95: ${percentile(readLatencies, 95).toFixed(1)}ms | p99: ${percentile(readLatencies, 99).toFixed(1)}ms\n`
    );

    // --------------------------------------------------------
    // SCENARIO 2: Overselling Race Condition (10 users buying 3 items)
    // --------------------------------------------------------
    const cat = await Category.findOne();
    const raceProd = await Product.create({
      name: 'Stress Test Limited GPU',
      slug: `stress-gpu-${Date.now()}`,
      description: 'Limited stock concurrency test item',
      brand: 'ASUS',
      category: cat._id,
      SKU: `STRESS-${Date.now()}`,
      price: 100000,
      stock: 3,
      isActive: true,
    });
    testProductId = raceProd._id;

    // Create 10 customers directly in DB + login cookies (bypasses auth rate limit for checkout race)
    const jwt = require('jsonwebtoken');
    const cookies = [];
    for (let i = 0; i < 10; i += 1) {
      const u = await User.create({
        name: `Race Buyer ${i}`,
        email: `race_${Date.now()}_${i}@techstore.pk`,
        phone: '+92 300 0000000',
        password: 'password123',
        role: 'customer',
      });
      cleanupUserIds.push(u._id);
      const token = jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
      cookies.push(`token=${token}`);
      await Cart.create({
        user: u._id,
        items: [{ product: raceProd._id, quantity: 1 }],
      });
    }

    const orderPayload = JSON.stringify({
      shippingAddress: {
        fullName: 'Race Buyer',
        email: 'race@techstore.pk',
        phone: '+92 300 0000000',
        address: 'House 1, Street 1',
        area: 'Gulberg III',
        city: 'Lahore',
        postalCode: '54660',
      },
    });

    const raceResults = await Promise.all(
      cookies.map((cookie) =>
        timedFetch(`${baseUrl}/api/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: cookie },
          body: orderPayload,
        })
      )
    );

    const raceCreated = raceResults.filter((r) => r.status === 201);
    const raceRejected = raceResults.filter((r) => r.status === 400);
    const raceServerErrors = raceResults.filter((r) => r.status >= 500);
    raceCreated.forEach((r) => r.data?.order?._id && cleanupOrderIds.push(r.data.order._id));

    const finalProd = await Product.findById(raceProd._id);
    console.log('2. INVENTORY OVERSELLING RACE TEST (10 concurrent buyers for stock = 3)');
    console.log(`   Orders Succeeded (201): ${raceCreated.length} (Expected: 3)`);
    console.log(`   Gracefully Rejected (400): ${raceRejected.length} (Expected: 7)`);
    console.log(`   Server Errors (500): ${raceServerErrors.length} (Expected: 0)`);
    console.log(`   Final Product Stock in DB: ${finalProd.stock} (Expected: 0 — NEVER negative!)\n`);

    // --------------------------------------------------------
    // SCENARIO 3: Coupon Usage Limit Race Condition (5 users, limit = 1)
    // --------------------------------------------------------
    await Product.findByIdAndUpdate(raceProd._id, { $set: { stock: 10 } });
    const raceCoupon = await Coupon.create({
      code: `RACE1_${Date.now()}`,
      discountType: 'fixed',
      discountValue: 5000,
      minimumOrderAmount: 10000,
      expiryDate: new Date(Date.now() + 86400000),
      usageLimit: 1,
      usedCount: 0,
      isActive: true,
    });
    testCouponId = raceCoupon._id;

    // Refill carts for first 5 buyers
    for (let i = 0; i < 5; i += 1) {
      await Cart.findOneAndUpdate(
        { user: cleanupUserIds[i] },
        { $set: { items: [{ product: raceProd._id, quantity: 1 }] } },
        { upsert: true }
      );
    }

    const couponOrderPayload = JSON.stringify({
      couponCode: raceCoupon.code,
      shippingAddress: {
        fullName: 'Coupon Racer',
        email: 'race@techstore.pk',
        phone: '+92 300 0000000',
        address: 'House 2',
        area: 'DHA',
        city: 'Karachi',
        postalCode: '75500',
      },
    });

    const couponRaceResults = await Promise.all(
      cookies.slice(0, 5).map((cookie) =>
        timedFetch(`${baseUrl}/api/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: cookie },
          body: couponOrderPayload,
        })
      )
    );
    const couponSucceeded = couponRaceResults.filter((r) => r.status === 201);
    couponSucceeded.forEach((r) => r.data?.order?._id && cleanupOrderIds.push(r.data.order._id));
    const finalCoupon = await Coupon.findById(raceCoupon._id);

    console.log('3. COUPON USAGE-LIMIT RACE TEST (5 concurrent buyers for usageLimit = 1)');
    console.log(`   Orders Succeeded with Coupon: ${couponSucceeded.length} (Ideal: 1)`);
    console.log(`   Final Coupon usedCount in DB: ${finalCoupon.usedCount} / ${finalCoupon.usageLimit}`);
    if (couponSucceeded.length > 1) {
      console.log('   ⚠ FINDING: Coupon usage check is non-atomic under simultaneous checkout!\n');
    } else {
      console.log('   ✔ Coupon usage limit held under concurrency!\n');
    }

    // --------------------------------------------------------
    // SCENARIO 4: Auth Brute-Force Rate Limiting (35 rapid login attempts)
    // --------------------------------------------------------
    let blockedAt = null;
    for (let i = 1; i <= 35; i += 1) {
      const r = await timedFetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'nobody@techstore.pk', password: 'wrongpassword' }),
      });
      if (r.status === 429 && blockedAt === null) {
        blockedAt = i;
        break;
      }
    }
    console.log('4. AUTH BRUTE-FORCE RATE LIMITER (35 rapid failed logins)');
    console.log(`   Rate limiter triggered HTTP 429 at attempt #${blockedAt || 'NOT TRIGGERED'}\n`);
  } finally {
    if (cleanupOrderIds.length) await Order.deleteMany({ _id: { $in: cleanupOrderIds } });
    if (cleanupUserIds.length) {
      await Cart.deleteMany({ user: { $in: cleanupUserIds } });
      await User.deleteMany({ _id: { $in: cleanupUserIds } });
    }
    if (testProductId) await Product.findByIdAndDelete(testProductId);
    if (testCouponId) await Coupon.findByIdAndDelete(testCouponId);
    await new Promise((resolve) => server.close(resolve));
    await mongoose.connection.close();
  }
};

runStressTests().catch((err) => {
  console.error('Stress test failed:', err);
  process.exit(1);
});
