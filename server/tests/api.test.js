require('dotenv').config();
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const app = require('../app');
const connectDB = require('../config/db');
const User = require('../models/User');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Review = require('../models/Review');
const ContactMessage = require('../models/ContactMessage');
const Newsletter = require('../models/Newsletter');

let server;
let baseUrl;

// Track test records for cleanup
const createdUserIds = [];
const createdOrderIds = [];
const createdReviewIds = [];
const createdMessageIds = [];
let createdSubscriberEmail = null;

const request = async (path, { method = 'GET', body, cookie } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (cookie) headers.Cookie = cookie;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const setCookie = res.headers.get('set-cookie');
  const tokenMatch = setCookie ? setCookie.match(/token=[^;]+/) : null;
  const data = await res.json();

  return { status: res.status, data, cookie: tokenMatch ? tokenMatch[0] : cookie };
};

describe('TechStore REST API End-to-End Test Suite', () => {
  const testEmail = `autotest_${Date.now()}@techstore.pk`;
  let customerCookie = null;
  let adminCookie = null;
  let sampleProduct = null;
  let initialStock = 0;

  before(async () => {
    await connectDB();
    server = await new Promise((resolve) => {
      const s = app.listen(0, () => resolve(s));
    });
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    // Clean up all records created during the test run
    if (createdReviewIds.length) {
      await Review.deleteMany({ _id: { $in: createdReviewIds } });
    }
    if (createdOrderIds.length) {
      await Order.deleteMany({ _id: { $in: createdOrderIds } });
    }
    if (createdUserIds.length) {
      await Cart.deleteMany({ user: { $in: createdUserIds } });
      await User.deleteMany({ _id: { $in: createdUserIds } });
    }
    if (createdMessageIds.length) {
      await ContactMessage.deleteMany({ _id: { $in: createdMessageIds } });
    }
    if (createdSubscriberEmail) {
      await Newsletter.deleteOne({ email: createdSubscriberEmail });
    }

    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.connection.close();
  });

  it('GET /api/health returns OK and connected MongoDB status', async () => {
    const res = await request('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.success, true);
    assert.equal(res.data.database.status, 'connected');
  });

  it('GET /api/categories and /api/products return seeded electronics catalog', async () => {
    const cats = await request('/api/categories');
    assert.equal(cats.status, 200);
    assert.ok(cats.data.categories.length >= 10);

    const prods = await request('/api/products?limit=5&sort=price_asc');
    assert.equal(prods.status, 200);
    assert.ok(prods.data.products.length > 0);
    sampleProduct = prods.data.products[0];
    initialStock = sampleProduct.stock;

    const search = await request(`/api/products/search?q=${encodeURIComponent(sampleProduct.brand)}`);
    assert.equal(search.status, 200);
    assert.ok(search.data.products.length > 0);
  });

  it('Auth lifecycle: register, duplicate check, /me, address CRUD, logout, login', async () => {
    // Register (even if client sends role: 'admin', server must enforce 'customer')
    const reg = await request('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Automated Tester',
        email: testEmail,
        phone: '+92 300 9998877',
        password: 'password123',
        role: 'admin',
      },
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.data.user.role, 'customer');
    assert.equal(reg.data.user.password, undefined);
    customerCookie = reg.cookie;
    createdUserIds.push(reg.data.user._id);

    // Duplicate email rejected
    const dup = await request('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Duplicate',
        email: testEmail,
        phone: '+92 300 9998877',
        password: 'password123',
      },
    });
    assert.equal(dup.status, 409);

    // Authenticated /me
    const me = await request('/api/auth/me', { cookie: customerCookie });
    assert.equal(me.status, 200);
    assert.equal(me.data.user.email, testEmail);

    // Add & update Pakistani address
    const addrAdd = await request('/api/users/addresses', {
      method: 'POST',
      cookie: customerCookie,
      body: {
        label: 'Home',
        fullName: 'Automated Tester',
        phone: '+92 300 9998877',
        address: 'House 22, Block C',
        area: 'Gulberg III',
        city: 'Lahore',
        postalCode: '54660',
      },
    });
    assert.equal(addrAdd.status, 201);
    const addressId = addrAdd.data.addresses[0]._id;

    const addrUpd = await request(`/api/users/addresses/${addressId}`, {
      method: 'PUT',
      cookie: customerCookie,
      body: { label: 'Office', city: 'Islamabad', area: 'F-7' },
    });
    assert.equal(addrUpd.status, 200);
    assert.equal(addrUpd.data.addresses[0].city, 'Islamabad');

    // Logout & re-login
    const out = await request('/api/auth/logout', { method: 'POST', cookie: customerCookie });
    assert.equal(out.status, 200);

    const login = await request('/api/auth/login', {
      method: 'POST',
      body: { email: testEmail, password: 'password123' },
    });
    assert.equal(login.status, 200);
    customerCookie = login.cookie;
  });

  it('Admin RBAC blocks unauthenticated (401) and customer (403) requests, allows admin (200)', async () => {
    const unauth = await request('/api/admin/dashboard');
    assert.equal(unauth.status, 401);

    const cust = await request('/api/admin/dashboard', { cookie: customerCookie });
    assert.equal(cust.status, 403);

    const adminLogin = await request('/api/auth/login', {
      method: 'POST',
      body: {
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
      },
    });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.data.user.role, 'admin');
    adminCookie = adminLogin.cookie;

    const dash = await request('/api/admin/dashboard', { cookie: adminCookie });
    assert.equal(dash.status, 200);
    assert.ok(dash.data.stats.totalProducts >= 30);
  });

  it('Cart server totals, COD Checkout with coupon, atomic stock decrement & cancellation restore', async () => {
    const addRes = await request('/api/cart', {
      method: 'POST',
      cookie: customerCookie,
      body: { productId: sampleProduct._id, quantity: 1 },
    });
    assert.equal(addRes.status, 200);
    assert.equal(addRes.data.cart.itemCount, 1);

    const orderRes = await request('/api/orders', {
      method: 'POST',
      cookie: customerCookie,
      body: {
        couponCode: 'TECH10',
        shippingAddress: {
          fullName: 'Automated Tester',
          email: testEmail,
          phone: '+92 300 9998877',
          address: 'House 22, Street 4',
          area: 'DHA Phase 6',
          city: 'Lahore',
          postalCode: '54792',
        },
      },
    });
    assert.equal(orderRes.status, 201);
    const order = orderRes.data.order;
    createdOrderIds.push(order._id);
    assert.equal(order.paymentMethod, 'COD');
    assert.equal(order.orderStatus, 'Pending');

    // Verify stock decremented
    const prodAfter = await request(`/api/products/${sampleProduct._id}`);
    assert.equal(prodAfter.data.product.stock, initialStock - 1);

    // Cancel order & verify stock restored
    const cancelRes = await request(`/api/orders/${order._id}/cancel`, {
      method: 'PUT',
      cookie: customerCookie,
      body: { reason: 'Automated test cleanup' },
    });
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.data.order.orderStatus, 'Cancelled');

    const prodRestored = await request(`/api/products/${sampleProduct._id}`);
    assert.equal(prodRestored.data.product.stock, initialStock);
  });

  it('Verified Review lifecycle: blocks unverified (403), allows after Delivered (201), blocks duplicate (409)', async () => {
    const unverified = await request('/api/reviews', {
      method: 'POST',
      cookie: customerCookie,
      body: {
        productId: sampleProduct._id,
        rating: 5,
        title: 'Unverified attempt',
        comment: 'Should fail before a delivered order exists',
      },
    });
    assert.equal(unverified.status, 403);

    // Place order and mark Delivered as admin
    await request('/api/cart', {
      method: 'POST',
      cookie: customerCookie,
      body: { productId: sampleProduct._id, quantity: 1 },
    });
    const orderRes = await request('/api/orders', {
      method: 'POST',
      cookie: customerCookie,
      body: {
        shippingAddress: {
          fullName: 'Automated Tester',
          email: testEmail,
          phone: '+92 300 9998877',
          address: 'Street 9',
          area: 'F-7',
          city: 'Islamabad',
          postalCode: '44000',
        },
      },
    });
    const orderId = orderRes.data.order._id;
    createdOrderIds.push(orderId);

    const deliverRes = await request(`/api/admin/orders/${orderId}/status`, {
      method: 'PUT',
      cookie: adminCookie,
      body: { orderStatus: 'Delivered', paymentStatus: 'Paid' },
    });
    assert.equal(deliverRes.status, 200);

    // Now verified review succeeds
    const rev = await request('/api/reviews', {
      method: 'POST',
      cookie: customerCookie,
      body: {
        productId: sampleProduct._id,
        rating: 5,
        title: 'Excellent device',
        comment: 'Genuine product with fast COD delivery.',
      },
    });
    assert.equal(rev.status, 201);
    createdReviewIds.push(rev.data.review._id);

    // Duplicate review for same order blocked
    const dupRev = await request('/api/reviews', {
      method: 'POST',
      cookie: customerCookie,
      body: {
        productId: sampleProduct._id,
        rating: 4,
        title: 'Second attempt',
        comment: 'Duplicate review should be blocked.',
      },
    });
    assert.equal(dupRev.status, 409);

    // Restore stock back to initialStock after delivered test order
    await request(`/api/admin/inventory/${sampleProduct._id}`, {
      method: 'PUT',
      cookie: adminCookie,
      body: { stock: initialStock },
    });
  });

  it('Contact Message & Newsletter Subscriber APIs and Admin Inbox endpoints work', async () => {
    createdSubscriberEmail = `sub_${Date.now()}@techstore.pk`;
    const subRes = await request('/api/newsletter/subscribe', {
      method: 'POST',
      body: { email: createdSubscriberEmail },
    });
    assert.equal(subRes.status, 201);

    const msgRes = await request('/api/contact', {
      method: 'POST',
      body: {
        name: 'Test Customer',
        email: testEmail,
        subject: 'COD Inquiry',
        message: 'Testing contact message storage and admin inbox.',
      },
    });
    assert.equal(msgRes.status, 201);
    createdMessageIds.push(msgRes.data.ticketId);

    const adminMsgs = await request('/api/admin/messages', { cookie: adminCookie });
    assert.equal(adminMsgs.status, 200);
    assert.ok(adminMsgs.data.messages.some((m) => m._id === msgRes.data.ticketId));

    const updMsg = await request(`/api/admin/messages/${msgRes.data.ticketId}/status`, {
      method: 'PUT',
      cookie: adminCookie,
      body: { status: 'Resolved' },
    });
    assert.equal(updMsg.status, 200);
    assert.equal(updMsg.data.data.status, 'Resolved');

    const adminSubs = await request('/api/admin/subscribers', { cookie: adminCookie });
    assert.equal(adminSubs.status, 200);
    assert.ok(adminSubs.data.subscribers.some((s) => s.email === createdSubscriberEmail));
  });
});
