# TechStore — Full-Stack MERN Electronics E-Commerce Platform

**TechStore** is a production-minded electronics e-commerce web application built with the **MERN stack (MongoDB, Express.js, React.js, Node.js)** and **Bootstrap 5**, localized for Pakistan with **PKR (`Rs.`)** pricing, Pakistani delivery addresses, and **Cash on Delivery (COD)** checkout (architected for future online payment gateway integration).

---

## Features

### Customer Storefront
- **Dynamic Homepage:** Hero banner, Shop by Category, Best Sellers, Special Offers, Latest Arrivals, Recommended Products, and database-backed Newsletter subscription.
- **Catalog & Filtering:** Search by product/brand/SKU, filter by category, brand, PKR price range, and minimum rating, sort by newest/popularity/price/rating, and server-side pagination.
- **Product Details:** Multi-image gallery, flexible electronics technical specifications, variant selectors, stock-capped quantity controls, verified-purchase customer reviews, related products, and recently viewed tracking.
- **Authentication & Profile:** Secure registration, login, logout, password reset token flow, HTTP-only JWT cookie sessions, profile & password management, and multiple Pakistani delivery addresses.
- **Shopping Cart & Wishlist:** MongoDB-persisted cart & wishlist for signed-in users, guest cart persistence in `localStorage` with automatic post-login server merge, and strict server-side price/stock validation.
- **Cash on Delivery Checkout & Orders:** Pakistani cities/areas form, live server-side coupon validation (`TECH10`, `WELCOME2000`), atomic stock reservation/decrement with rollback safety, immutable order snapshots, visual order progress timeline, and eligible order cancellation with automatic stock restoration.
- **Support & Informational Pages:** Contact Us (saved to MongoDB), About, Terms & Conditions, Privacy Policy, 404 page, and React Error Boundary.

### Admin Dashboard (`/admin/*`)
- **Server-Enforced RBAC:** Protected by `protect` + `adminOnly` middleware on every admin endpoint.
- **Live Analytics Dashboard:** MongoDB aggregations for Total Revenue, Total Orders, Total Customers, Total Products, Pending Orders, Low-Stock Alerts, plus interactive **Recharts** visualizations (Monthly Revenue AreaChart, Order Status PieChart, Best-Selling Products BarChart).
- **Full Management Suite:**
  - **Products:** CRUD, image upload (`multer`) + URL support, dynamic specs & variants, active/featured toggles.
  - **Categories:** CRUD with image upload and protection against deleting non-empty categories.
  - **Orders:** Search/filter, lifecycle status transitions, status history, and COD `Pending` &rarr; `Paid` collection tracking.
  - **Customers:** Search, order history view, activate/deactivate accounts (prevents self-disable and removing the last active admin).
  - **Inventory:** Low-stock / out-of-stock filtering and inline stock updates.
  - **Coupons:** Percentage and fixed PKR promo codes with min order amount, max discount, expiry, and usage limits.
  - **Reviews:** Moderation and deletion with automatic product rating recalculation.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React.js, Vite, JavaScript, Bootstrap 5, React Bootstrap, React Router DOM, Axios, React Context API, React Icons, React Toastify, Recharts |
| **Backend** | Node.js, Express.js, JavaScript, MongoDB, Mongoose ODM, JWT (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `express-validator`, `helmet`, `cors`, `express-rate-limit`, `multer`, `dotenv` |

---

## Architecture & Folder Structure

```text
TechStore/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/         # Reusable UI components & ErrorBoundary
│   │   ├── context/            # AuthContext, CartContext
│   │   ├── hooks/              # useAuth, useCart
│   │   ├── layouts/            # CustomerLayout, AdminLayout
│   │   ├── pages/              # Storefront pages & admin/ pages
│   │   ├── routes/             # AppRoutes (with lazy-loaded admin chunks)
│   │   ├── services/           # Axios API client (withCredentials: true)
│   │   └── utils/              # Pakistani locations & helpers
│   ├── .env.example
│   └── package.json
│
├── server/                     # Node.js + Express REST API
│   ├── config/                 # MongoDB connection (db.js)
│   ├── controllers/            # Modular business logic controllers
│   ├── middleware/             # Auth/RBAC, validation, sanitization, uploads, errors
│   ├── models/                 # User, Product, Category, Cart, Order, Coupon, Review, Newsletter, ContactMessage
│   ├── routes/                 # RESTful Express routers
│   ├── seeders/                # Idempotent database seeder (seed.js)
│   ├── uploads/                # Uploaded product/category images
│   ├── utils/                  # JWT & HTTP-only cookie helpers
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites
- **Node.js** v18+ and **npm**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

### 1. Clone & Install Dependencies

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Environment Configuration

Create `server/.env` from `server/.env.example`:

```env
PORT=5000
NODE_ENV=development

MONGO_URI=mongodb://127.0.0.1:27017/techstore

JWT_SECRET=replace_with_secure_random_secret
JWT_EXPIRES_IN=1d

CLIENT_URL=http://localhost:5173

ADMIN_NAME=Store Administrator
ADMIN_EMAIL=admin@techstore.com
ADMIN_PASSWORD=your-secure-admin-password
```

Create `client/.env` from `client/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

> **Security Note:** Never commit `.env` files to version control. Always use a strong `JWT_SECRET` and `ADMIN_PASSWORD` in production.

### 3. Seed the Database

Run the idempotent seeder to create the initial administrator account (from `server/.env`), 10 electronics categories, 30 PKR-priced products, and 2 promo coupons (`TECH10` and `WELCOME2000`):

```bash
cd server
npm run seed
```

Running `npm run seed` multiple times will safely upsert records without creating duplicates.

### 4. Run the Application

Start the backend server (port `5000`):

```bash
cd server
npm run dev
```

Start the frontend development server (port `5173`):

```bash
cd client
npm run dev
```

Open **http://localhost:5173** in your browser.

### Admin Account Access
Log in at `/login` using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` configured in `server/.env`. Admin users are automatically redirected to `/admin/dashboard`.

---

## REST API Overview

| Domain | Endpoints |
| --- | --- |
| **Health** | `GET /api/health` |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` |
| **Users** | `GET/PUT /api/users/profile`, `PUT /api/users/change-password`, `POST /api/users/addresses`, `DELETE /api/users/addresses/:addressId` |
| **Products** | `GET /api/products`, `GET /api/products/featured`, `GET /api/products/search`, `GET /api/products/:id` |
| **Categories** | `GET /api/categories`, `GET /api/categories/:slug` |
| **Cart** | `GET/POST/DELETE /api/cart`, `POST /api/cart/merge`, `PUT/DELETE /api/cart/:productId` |
| **Wishlist** | `GET /api/wishlist`, `POST/DELETE /api/wishlist/:productId` |
| **Orders** | `POST /api/orders/validate-coupon`, `POST /api/orders`, `GET /api/orders/my-orders`, `GET /api/orders/:id`, `PUT /api/orders/:id/cancel` |
| **Reviews** | `GET /api/reviews/product/:productId`, `GET /api/reviews/can-review/:productId`, `POST /api/reviews` |
| **Support** | `POST /api/newsletter/subscribe`, `POST /api/contact` |
| **Admin** | `GET /api/admin/dashboard`, `POST /api/admin/upload`, CRUD on `/api/admin/products`, `/api/admin/categories`, `/api/admin/orders`, `/api/admin/users`, `/api/admin/inventory`, `/api/admin/coupons`, `/api/admin/reviews` |

---

## Notes on Email & Future Payment Gateways
- **Password Reset Email:** The `/api/auth/forgot-password` endpoint implements secure SHA-256 hashed 15-minute reset tokens. In development mode, the token is returned for testing; for production email delivery, integrate an SMTP provider (e.g., Nodemailer / SendGrid / SES) inside `server/controllers/authController.js`.
- **Online Payments:** Checkout currently uses Cash on Delivery (`COD`). The `Order` schema (`paymentMethod`, `paymentStatus`) is structured to cleanly support adding JazzCash, EasyPaisa, or Stripe in the future.

---

## Screenshots

*(Add screenshots of the Storefront Homepage, Product Details, Checkout, and Admin Dashboard here after deployment.)*
