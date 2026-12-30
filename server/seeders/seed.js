require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Promotion = require('../models/Promotion');

const categoriesData = [
  {
    name: 'Smartphones',
    slug: 'smartphones',
    description: 'PTA-approved flagship and mid-range 5G smartphones.',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Laptops',
    slug: 'laptops',
    description: 'Ultrabooks, workstation laptops, and everyday notebooks.',
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Gaming',
    slug: 'gaming',
    description: 'Consoles, gaming laptops, controllers, and high-FPS gear.',
    image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Headphones & Earphones',
    slug: 'headphones-earphones',
    description: 'Noise-cancelling headphones and true wireless earbuds.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Smart Watches',
    slug: 'smart-watches',
    description: 'Fitness trackers and connected smartwatches with health sensors.',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Tablets',
    slug: 'tablets',
    description: 'Portable tablets for creativity, reading, and productivity.',
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Computer Accessories',
    slug: 'computer-accessories',
    description: 'Mechanical keyboards, precision mice, hubs, and external SSDs.',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Cameras',
    slug: 'cameras',
    description: 'Mirrorless cameras, vlogging kits, and action cameras.',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Monitors',
    slug: 'monitors',
    description: '4K creator displays, ultrawide monitors, and 240Hz gaming screens.',
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Speakers',
    slug: 'speakers',
    description: 'Portable Bluetooth speakers and home audio systems.',
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=600&q=80',
  },
];

// Realistic Pakistani PKR pricing
const productsData = [
  // Smartphones (3)
  {
    name: 'iPhone 16 Pro Max 256GB (PTA Approved)',
    slug: 'iphone-16-pro-max-256gb',
    brand: 'Apple',
    categorySlug: 'smartphones',
    SKU: 'TS-PHN-001',
    price: 519999,
    discountPrice: 489999,
    stock: 25,
    soldCount: 142,
    rating: 4.9,
    numReviews: 38,
    isFeatured: true,
    description: 'Titanium design with A18 Pro chip, 6.9-inch Super Retina XDR display, 5x Telephoto camera, and official PTA approval.',
    images: [{ url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80', alt: 'iPhone 16 Pro Max' }],
    specifications: { Processor: 'Apple A18 Pro', RAM: '8GB', Storage: '256GB', Display: '6.9" OLED 120Hz', Battery: '4685 mAh', OS: 'iOS 18', Connectivity: '5G, Wi-Fi 7, USB-C' },
    variants: [{ name: 'Color', options: ['Desert Titanium', 'Black Titanium', 'Natural Titanium'] }],
  },
  {
    name: 'Samsung Galaxy S25 Ultra 512GB (PTA Approved)',
    slug: 'samsung-galaxy-s25-ultra-512gb',
    brand: 'Samsung',
    categorySlug: 'smartphones',
    SKU: 'TS-PHN-002',
    price: 469999,
    discountPrice: 444999,
    stock: 18,
    soldCount: 118,
    rating: 4.8,
    numReviews: 29,
    isFeatured: true,
    description: 'Built-in S Pen, 200MP pro-grade camera system, Snapdragon 8 Elite performance, and 1-year official Pakistan warranty.',
    images: [{ url: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=800&q=80', alt: 'Samsung Galaxy S25 Ultra' }],
    specifications: { Processor: 'Snapdragon 8 Elite', RAM: '12GB', Storage: '512GB', Display: '6.9" Dynamic AMOLED 2X', Battery: '5000 mAh', OS: 'Android 15', Connectivity: '5G, Wi-Fi 7, Bluetooth 5.4' },
    variants: [{ name: 'Color', options: ['Titanium Black', 'Titanium Gray', 'Titanium Blue'] }],
  },
  {
    name: 'Samsung Galaxy A55 5G 256GB (Official Warranty)',
    slug: 'sony-xperia-1-vi-256gb',
    brand: 'Samsung',
    categorySlug: 'smartphones',
    SKU: 'TS-PHN-003',
    price: 139999,
    discountPrice: 129999,
    stock: 30,
    soldCount: 164,
    rating: 4.6,
    numReviews: 44,
    isFeatured: false,
    description: 'Premium metal frame, 120Hz Super AMOLED display, IP67 water resistance, and 50MP OIS camera.',
    images: [{ url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80', alt: 'Samsung Galaxy A55 5G' }],
    specifications: { Processor: 'Exynos 1480', RAM: '8GB', Storage: '256GB', Display: '6.6" Super AMOLED 120Hz', Battery: '5000 mAh', OS: 'Android 14', Connectivity: '5G, Wi-Fi 6, NFC' },
    variants: [{ name: 'Color', options: ['Awesome Navy', 'Awesome Iceblue'] }],
  },

  // Laptops (3)
  {
    name: 'MacBook Pro 14" M4 Pro 24GB/512GB',
    slug: 'macbook-pro-14-m4-pro',
    brand: 'Apple',
    categorySlug: 'laptops',
    SKU: 'TS-LAP-001',
    price: 639999,
    discountPrice: 614999,
    stock: 15,
    soldCount: 95,
    rating: 4.9,
    numReviews: 31,
    isFeatured: true,
    description: 'Liquid Retina XDR display, M4 Pro silicon, and all-day battery life for software engineers and creators.',
    images: [{ url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80', alt: 'MacBook Pro 14' }],
    specifications: { Processor: 'Apple M4 Pro (12-Core)', RAM: '24GB Unified', Storage: '512GB NVMe SSD', Display: '14.2" Liquid Retina XDR', Battery: 'Up to 22 hours', OS: 'macOS Sequoia', Connectivity: '3x Thunderbolt 5, HDMI, MagSafe 3' },
    variants: [{ name: 'Color', options: ['Space Black', 'Silver'] }],
  },
  {
    name: 'Dell XPS 15 OLED Core Ultra 7',
    slug: 'dell-xps-15-oled-ultra-7',
    brand: 'Dell',
    categorySlug: 'laptops',
    SKU: 'TS-LAP-002',
    price: 519999,
    discountPrice: 484999,
    stock: 14,
    soldCount: 76,
    rating: 4.7,
    numReviews: 22,
    isFeatured: true,
    description: 'CNC machined aluminum chassis with 3.5K OLED touch display and NVIDIA RTX 4060 graphics.',
    images: [{ url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80', alt: 'Dell XPS 15' }],
    specifications: { Processor: 'Intel Core Ultra 7 155H', RAM: '32GB DDR5', Storage: '1TB PCIe 4.0 SSD', Display: '15.6" 3.5K OLED', Battery: '86Wh', OS: 'Windows 11 Pro', Connectivity: 'Thunderbolt 4, Wi-Fi 6E, SD Reader' },
    variants: [{ name: 'Finish', options: ['Platinum Silver', 'Graphite'] }],
  },
  {
    name: 'ASUS Zenbook 14 OLED Ultrabook',
    slug: 'asus-zenbook-14-oled',
    brand: 'ASUS',
    categorySlug: 'laptops',
    SKU: 'TS-LAP-003',
    price: 319999,
    discountPrice: 289999,
    stock: 22,
    soldCount: 84,
    rating: 4.6,
    numReviews: 19,
    isFeatured: false,
    description: 'Ultra-thin 1.2kg laptop with vibrant 120Hz OLED display and long-lasting 75Wh battery.',
    images: [{ url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80', alt: 'ASUS Zenbook 14' }],
    specifications: { Processor: 'Intel Core Ultra 5 125H', RAM: '16GB LPDDR5X', Storage: '512GB SSD', Display: '14" 2.8K OLED 120Hz', Battery: '75Wh', OS: 'Windows 11 Home', Connectivity: '2x Thunderbolt 4, HDMI 2.1, Wi-Fi 6E' },
    variants: [{ name: 'Color', options: ['Ponder Blue', 'Foggy Silver'] }],
  },

  // Gaming (3)
  {
    name: 'PlayStation 5 Slim 1TB Console',
    slug: 'playstation-5-slim-1tb',
    brand: 'Sony',
    categorySlug: 'gaming',
    SKU: 'TS-GAM-001',
    price: 174999,
    discountPrice: 164999,
    stock: 30,
    soldCount: 210,
    rating: 4.9,
    numReviews: 64,
    isFeatured: true,
    description: 'Lightning-fast 1TB SSD, ray tracing, 4K 120Hz output, and DualSense haptic controller.',
    images: [{ url: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=800&q=80', alt: 'PlayStation 5 Slim' }],
    specifications: { Processor: 'AMD Ryzen Zen 2 8-Core', RAM: '16GB GDDR6', Storage: '1TB Custom NVMe SSD', Display: 'Up to 4K 120Hz HDR', Connectivity: 'HDMI 2.1, Wi-Fi 6, Ethernet, USB-C' },
    variants: [{ name: 'Edition', options: ['Disc Edition', 'Digital Edition'] }],
  },
  {
    name: 'ASUS ROG Zephyrus G16 RTX 4070',
    slug: 'asus-rog-zephyrus-g16-rtx4070',
    brand: 'ASUS',
    categorySlug: 'gaming',
    SKU: 'TS-GAM-002',
    price: 649999,
    discountPrice: 599999,
    stock: 9,
    soldCount: 53,
    rating: 4.8,
    numReviews: 17,
    isFeatured: true,
    description: '240Hz ROG Nebula OLED gaming laptop with NVIDIA GeForce RTX 4070 and Tri-Fan cooling.',
    images: [{ url: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=800&q=80', alt: 'ASUS ROG Zephyrus G16' }],
    specifications: { Processor: 'Intel Core Ultra 9 185H', RAM: '32GB LPDDR5X', Storage: '1TB NVMe SSD', Display: '16" 2.5K OLED 240Hz', Battery: '90Wh', OS: 'Windows 11 Home' },
    variants: [{ name: 'Color', options: ['Eclipse Gray', 'Platinum White'] }],
  },
  {
    name: 'Logitech G Pro X Superlight 2 Mouse',
    slug: 'logitech-g-pro-x-superlight-2',
    brand: 'Logitech',
    categorySlug: 'gaming',
    SKU: 'TS-GAM-003',
    price: 44999,
    discountPrice: 39999,
    stock: 45,
    soldCount: 165,
    rating: 4.8,
    numReviews: 41,
    isFeatured: false,
    description: '60g ultra-lightweight esports wireless mouse with HERO 2 32K sensor and LIGHTFORCE switches.',
    images: [{ url: 'https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=800&q=80', alt: 'Logitech G Pro X Superlight 2' }],
    specifications: { Sensor: 'HERO 2 (32,000 DPI)', Weight: '60g', Battery: 'Up to 95 hours', Connectivity: 'LIGHTSPEED Wireless, USB-C' },
    variants: [{ name: 'Color', options: ['Black', 'White', 'Magenta'] }],
  },

  // Headphones & Earphones (3)
  {
    name: 'Sony WH-1000XM5 Wireless ANC Headphones',
    slug: 'sony-wh-1000xm5-anc',
    brand: 'Sony',
    categorySlug: 'headphones-earphones',
    SKU: 'TS-AUD-001',
    price: 114999,
    discountPrice: 99999,
    stock: 35,
    soldCount: 189,
    rating: 4.9,
    numReviews: 52,
    isFeatured: true,
    description: 'Industry-leading Active Noise Cancellation with 8 microphones and 30-hour battery life.',
    images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', alt: 'Sony WH-1000XM5' }],
    specifications: { Driver: '30mm Carbon Fiber', Battery: '30 hours (ANC On)', Connectivity: 'Bluetooth 5.2, LDAC, 3.5mm, USB-C', Weight: '250g' },
    variants: [{ name: 'Color', options: ['Black', 'Silver', 'Midnight Blue'] }],
  },
  {
    name: 'Apple AirPods Pro 2 (USB-C)',
    slug: 'apple-airpods-pro-2-usbc',
    brand: 'Apple',
    categorySlug: 'headphones-earphones',
    SKU: 'TS-AUD-002',
    price: 72999,
    discountPrice: 64999,
    stock: 50,
    soldCount: 230,
    rating: 4.8,
    numReviews: 71,
    isFeatured: true,
    description: 'H2 chip, Adaptive Audio, Active Noise Cancellation, and MagSafe USB-C charging case.',
    images: [{ url: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=80', alt: 'AirPods Pro 2' }],
    specifications: { Chip: 'Apple H2', Battery: '6 hrs (30 hrs with case)', Connectivity: 'Bluetooth 5.3, USB-C, MagSafe', Protection: 'IP54 Dust & Water Resistant' },
    variants: [],
  },
  {
    name: 'Bose QuietComfort Ultra Headphones',
    slug: 'bose-quietcomfort-ultra',
    brand: 'Bose',
    categorySlug: 'headphones-earphones',
    SKU: 'TS-AUD-003',
    price: 124999,
    discountPrice: 112999,
    stock: 19,
    soldCount: 68,
    rating: 4.7,
    numReviews: 24,
    isFeatured: false,
    description: 'Immersive spatial audio and world-class quiet comfort for travel and studio listening.',
    images: [{ url: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80', alt: 'Bose QuietComfort Ultra' }],
    specifications: { Battery: '24 hours', Connectivity: 'Bluetooth 5.3, aptX Adaptive, USB-C', Weight: '252g' },
    variants: [{ name: 'Color', options: ['Black', 'White Smoke'] }],
  },

  // Smart Watches (3)
  {
    name: 'Apple Watch Ultra 2 Titanium 49mm',
    slug: 'apple-watch-ultra-2-49mm',
    brand: 'Apple',
    categorySlug: 'smart-watches',
    SKU: 'TS-WTC-001',
    price: 239999,
    discountPrice: 224999,
    stock: 16,
    soldCount: 88,
    rating: 4.9,
    numReviews: 27,
    isFeatured: true,
    description: 'Rugged 49mm titanium case, 3000-nit display, dual-frequency GPS, and 36-hour battery.',
    images: [{ url: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80', alt: 'Apple Watch Ultra 2' }],
    specifications: { Display: '49mm Always-On Retina (3000 nits)', Battery: 'Up to 36 hours', Protection: '100m Water Resistant, EN13319', Connectivity: 'GPS + Cellular, Wi-Fi, Bluetooth 5.3' },
    variants: [{ name: 'Band', options: ['Alpine Loop', 'Trail Loop', 'Ocean Band'] }],
  },
  {
    name: 'Samsung Galaxy Watch 7 44mm',
    slug: 'samsung-galaxy-watch-7-44mm',
    brand: 'Samsung',
    categorySlug: 'smart-watches',
    SKU: 'TS-WTC-002',
    price: 89999,
    discountPrice: 79999,
    stock: 28,
    soldCount: 94,
    rating: 4.6,
    numReviews: 18,
    isFeatured: false,
    description: '3nm Exynos processor, BioActive health sensor, sleep coaching, and Sapphire Crystal glass.',
    images: [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', alt: 'Samsung Galaxy Watch 7' }],
    specifications: { Processor: 'Exynos W1000 (3nm)', Display: '1.5" Super AMOLED', Battery: '425 mAh', OS: 'Wear OS 5', Connectivity: 'Bluetooth 5.3, Wi-Fi, NFC, Dual GPS' },
    variants: [{ name: 'Color', options: ['Green', 'Silver'] }],
  },
  {
    name: 'Garmin Fenix 8 AMOLED 47mm',
    slug: 'garmin-fenix-8-amoled-47mm',
    brand: 'Garmin',
    categorySlug: 'smart-watches',
    SKU: 'TS-WTC-003',
    price: 294999,
    discountPrice: null,
    stock: 10,
    soldCount: 34,
    rating: 4.8,
    numReviews: 11,
    isFeatured: false,
    description: 'Multisport GPS smartwatch with built-in LED flashlight, dive rating, and 16-day battery.',
    images: [{ url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80', alt: 'Garmin Fenix 8' }],
    specifications: { Display: '1.4" AMOLED Sapphire', Battery: 'Up to 16 days', Storage: '32GB Maps & Music', Protection: '10 ATM' },
    variants: [{ name: 'Color', options: ['Carbon Gray', 'Titanium'] }],
  },

  // Tablets (3)
  {
    name: 'iPad Pro 13" M4 256GB Wi-Fi',
    slug: 'ipad-pro-13-m4-256gb',
    brand: 'Apple',
    categorySlug: 'tablets',
    SKU: 'TS-TAB-001',
    price: 389999,
    discountPrice: 369999,
    stock: 14,
    soldCount: 67,
    rating: 4.9,
    numReviews: 23,
    isFeatured: true,
    description: 'Ultra Retina XDR tandem OLED display in an impossibly thin 5.1mm aluminum enclosure.',
    images: [{ url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80', alt: 'iPad Pro 13 M4' }],
    specifications: { Processor: 'Apple M4', Storage: '256GB', Display: '13" Ultra Retina XDR OLED', OS: 'iPadOS 18', Connectivity: 'Wi-Fi 6E, Thunderbolt / USB 4' },
    variants: [{ name: 'Color', options: ['Space Black', 'Silver'] }],
  },
  {
    name: 'Samsung Galaxy Tab S10 Ultra 256GB',
    slug: 'samsung-galaxy-tab-s10-ultra',
    brand: 'Samsung',
    categorySlug: 'tablets',
    SKU: 'TS-TAB-002',
    price: 349999,
    discountPrice: 324999,
    stock: 11,
    soldCount: 49,
    rating: 4.7,
    numReviews: 15,
    isFeatured: false,
    description: 'Massive 14.6-inch anti-reflective AMOLED display with S Pen included in the box.',
    images: [{ url: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?auto=format&fit=crop&w=800&q=80', alt: 'Galaxy Tab S10 Ultra' }],
    specifications: { RAM: '12GB', Storage: '256GB (microSD up to 1.5TB)', Display: '14.6" Dynamic AMOLED 2X 120Hz', Battery: '11200 mAh', OS: 'Android 14' },
    variants: [{ name: 'Color', options: ['Moonstone Gray', 'Platinum Silver'] }],
  },
  {
    name: 'Lenovo Tab P12 Pro 256GB',
    slug: 'lenovo-tab-p12-pro-256gb',
    brand: 'Lenovo',
    categorySlug: 'tablets',
    SKU: 'TS-TAB-003',
    price: 159999,
    discountPrice: 144999,
    stock: 20,
    soldCount: 38,
    rating: 4.4,
    numReviews: 12,
    isFeatured: false,
    description: '12.6-inch AMOLED entertainment and productivity tablet with JBL quad speakers.',
    images: [{ url: 'https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?auto=format&fit=crop&w=800&q=80', alt: 'Lenovo Tab P12 Pro' }],
    specifications: { Processor: 'Snapdragon 870', RAM: '8GB', Storage: '256GB', Display: '12.6" AMOLED 120Hz', Battery: '10200 mAh' },
    variants: [],
  },

  // Computer Accessories (3)
  {
    name: 'Logitech MX Master 3S Wireless Mouse',
    slug: 'logitech-mx-master-3s',
    brand: 'Logitech',
    categorySlug: 'computer-accessories',
    SKU: 'TS-ACC-001',
    price: 31999,
    discountPrice: 28999,
    stock: 60,
    soldCount: 245,
    rating: 4.9,
    numReviews: 82,
    isFeatured: true,
    description: 'Quiet clicks, 8000 DPI track-on-glass sensor, and MagSpeed electromagnetic scroll wheel.',
    images: [{ url: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80', alt: 'Logitech MX Master 3S' }],
    specifications: { Sensor: '8000 DPI Darkfield', Battery: 'Up to 70 days', Connectivity: 'Bluetooth, Logi Bolt USB, USB-C' },
    variants: [{ name: 'Color', options: ['Graphite', 'Pale Gray'] }],
  },
  {
    name: 'Logitech MX Mechanical Wireless Keyboard',
    slug: 'logitech-mx-mechanical-keyboard',
    brand: 'Logitech',
    categorySlug: 'computer-accessories',
    SKU: 'TS-ACC-002',
    price: 49999,
    discountPrice: 44999,
    stock: 32,
    soldCount: 112,
    rating: 4.7,
    numReviews: 34,
    isFeatured: false,
    description: 'Low-profile tactile mechanical switches with smart backlighting and multi-device pairing.',
    images: [{ url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80', alt: 'MX Mechanical Keyboard' }],
    specifications: { Switches: 'Tactile Quiet Low-Profile', Battery: 'Up to 15 days backlit', Connectivity: 'Bluetooth, Logi Bolt, USB-C' },
    variants: [{ name: 'Layout', options: ['Full Size', 'Mini'] }],
  },
  {
    name: 'Samsung T9 Portable SSD 2TB USB 3.2',
    slug: 'samsung-t9-portable-ssd-2tb',
    brand: 'Samsung',
    categorySlug: 'computer-accessories',
    SKU: 'TS-ACC-003',
    price: 66999,
    discountPrice: 57999,
    stock: 40,
    soldCount: 134,
    rating: 4.8,
    numReviews: 29,
    isFeatured: false,
    description: 'Up to 2,000 MB/s read/write speeds in a rugged, thermal-guarded pocket-sized drive.',
    images: [{ url: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=800&q=80', alt: 'Samsung T9 SSD' }],
    specifications: { Storage: '2TB NVMe', Speed: 'Up to 2000 MB/s', Connectivity: 'USB 3.2 Gen 2x2 (USB-C)', Protection: '3m Drop Resistant' },
    variants: [{ name: 'Capacity', options: ['1TB', '2TB', '4TB'] }],
  },

  // Cameras (3)
  {
    name: 'Sony Alpha a7 IV Full-Frame Mirrorless',
    slug: 'sony-alpha-a7-iv-body',
    brand: 'Sony',
    categorySlug: 'cameras',
    SKU: 'TS-CAM-001',
    price: 729999,
    discountPrice: 689999,
    stock: 8,
    soldCount: 44,
    rating: 4.9,
    numReviews: 19,
    isFeatured: true,
    description: '33MP full-frame Exmor R sensor, 4K 60p 10-bit video, and real-time Eye AF.',
    images: [{ url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80', alt: 'Sony Alpha a7 IV' }],
    specifications: { Sensor: '33MP Full-Frame CMOS', Video: '4K 60p 10-bit 4:2:2', Mount: 'Sony E-Mount', Connectivity: 'Wi-Fi, Bluetooth, USB-C, Full HDMI' },
    variants: [{ name: 'Kit', options: ['Body Only', 'With 28-70mm Lens'] }],
  },
  {
    name: 'Canon EOS R6 Mark II Mirrorless Camera',
    slug: 'canon-eos-r6-mark-ii',
    brand: 'Canon',
    categorySlug: 'cameras',
    SKU: 'TS-CAM-002',
    price: 679999,
    discountPrice: 639999,
    stock: 7,
    soldCount: 36,
    rating: 4.8,
    numReviews: 14,
    isFeatured: false,
    description: '24.2MP full-frame sensor with 40fps electronic shutter and in-body 8-stop stabilization.',
    images: [{ url: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=800&q=80', alt: 'Canon EOS R6 Mark II' }],
    specifications: { Sensor: '24.2MP Full-Frame', Burst: '40 fps Electronic', Video: '4K 60p Oversampled', Mount: 'Canon RF' },
    variants: [],
  },
  {
    name: 'Sony ZV-E10 II Vlogging Camera Kit',
    slug: 'sony-zv-e10-ii-kit',
    brand: 'Sony',
    categorySlug: 'cameras',
    SKU: 'TS-CAM-003',
    price: 319999,
    discountPrice: 294999,
    stock: 15,
    soldCount: 62,
    rating: 4.7,
    numReviews: 21,
    isFeatured: false,
    description: 'Compact APS-C creator camera with directional 3-capsule mic and 16-50mm power zoom lens.',
    images: [{ url: 'https://images.unsplash.com/photo-1510127034890-ba27508e9f1c?auto=format&fit=crop&w=800&q=80', alt: 'Sony ZV-E10 II' }],
    specifications: { Sensor: '26MP APS-C CMOS', Video: '4K 60p 10-bit', Display: '3.0" Vari-Angle Touch LCD', Connectivity: 'USB-C Livestreaming, Wi-Fi 5GHz' },
    variants: [{ name: 'Color', options: ['Black', 'White'] }],
  },

  // Monitors (3)
  {
    name: 'LG UltraGear 27" 4K 144Hz Nano IPS Monitor',
    slug: 'lg-ultragear-27-4k-144hz',
    brand: 'LG',
    categorySlug: 'monitors',
    SKU: 'TS-MON-001',
    price: 179999,
    discountPrice: 159999,
    stock: 17,
    soldCount: 83,
    rating: 4.8,
    numReviews: 26,
    isFeatured: true,
    description: '1ms GtG response time, HDMI 2.1, VESA DisplayHDR 400, and G-SYNC / FreeSync Premium Pro.',
    images: [{ url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80', alt: 'LG UltraGear 27 4K' }],
    specifications: { Display: '27" 3840x2160 Nano IPS', RefreshRate: '144Hz', ResponseTime: '1ms GtG', Connectivity: '2x HDMI 2.1, DisplayPort 1.4, USB Hub' },
    variants: [],
  },
  {
    name: 'Dell UltraSharp 32" 4K USB-C Hub Monitor',
    slug: 'dell-ultrasharp-32-4k-usbc',
    brand: 'Dell',
    categorySlug: 'monitors',
    SKU: 'TS-MON-002',
    price: 264999,
    discountPrice: 244999,
    stock: 13,
    soldCount: 59,
    rating: 4.8,
    numReviews: 18,
    isFeatured: false,
    description: 'IPS Black panel with 2000:1 contrast ratio, 98% DCI-P3, and 90W USB-C single-cable power.',
    images: [{ url: 'https://images.unsplash.com/photo-1586210579191-33b45e38fa2c?auto=format&fit=crop&w=800&q=80', alt: 'Dell UltraSharp 32 4K' }],
    specifications: { Display: '31.5" 4K IPS Black', ColorGamut: '98% DCI-P3, 100% sRGB', PowerDelivery: '90W USB-C', Connectivity: 'USB-C, HDMI, DP, RJ45 Ethernet' },
    variants: [],
  },
  {
    name: 'Samsung Odyssey OLED G9 49" Curved Monitor',
    slug: 'samsung-odyssey-oled-g9-49',
    brand: 'Samsung',
    categorySlug: 'monitors',
    SKU: 'TS-MON-003',
    price: 459999,
    discountPrice: 419999,
    stock: 6,
    soldCount: 31,
    rating: 4.9,
    numReviews: 13,
    isFeatured: true,
    description: 'Super ultrawide 32:9 Dual QHD OLED display with 240Hz refresh rate and 0.03ms response.',
    images: [{ url: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=800&q=80', alt: 'Samsung Odyssey OLED G9' }],
    specifications: { Display: '49" 5120x1440 OLED 1800R', RefreshRate: '240Hz', ResponseTime: '0.03ms', Connectivity: 'HDMI 2.1, Micro HDMI, DisplayPort 1.4' },
    variants: [],
  },

  // Speakers (3)
  {
    name: 'Bose SoundLink Max Portable Speaker',
    slug: 'bose-soundlink-max-speaker',
    brand: 'Bose',
    categorySlug: 'speakers',
    SKU: 'TS-SPK-001',
    price: 114999,
    discountPrice: 104999,
    stock: 24,
    soldCount: 77,
    rating: 4.7,
    numReviews: 20,
    isFeatured: false,
    description: 'Deep stereo bass, IP67 waterproof/dustproof build, and 20-hour battery with USB-C power bank.',
    images: [{ url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80', alt: 'Bose SoundLink Max' }],
    specifications: { Battery: 'Up to 20 hours', Protection: 'IP67 Waterproof', Connectivity: 'Bluetooth 5.3, AUX, USB-C' },
    variants: [{ name: 'Color', options: ['Black', 'Blue Dusk'] }],
  },
  {
    name: 'Sony SRS-XG300 X-Series Bluetooth Speaker',
    slug: 'sony-srs-xg300-speaker',
    brand: 'Sony',
    categorySlug: 'speakers',
    SKU: 'TS-SPK-002',
    price: 84999,
    discountPrice: 74999,
    stock: 27,
    soldCount: 91,
    rating: 4.6,
    numReviews: 25,
    isFeatured: false,
    description: 'MEGA BASS sound, retractable handle, ambient illumination, and 25-hour battery life.',
    images: [{ url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80', alt: 'Sony SRS-XG300' }],
    specifications: { Battery: '25 hours', Protection: 'IP67 Waterproof & Rustproof', Connectivity: 'Bluetooth 5.2, LDAC, 3.5mm' },
    variants: [{ name: 'Color', options: ['Black', 'Light Gray'] }],
  },
  {
    name: 'Apple HomePod (2nd Generation)',
    slug: 'apple-homepod-2nd-gen',
    brand: 'Apple',
    categorySlug: 'speakers',
    SKU: 'TS-SPK-003',
    price: 92999,
    discountPrice: null,
    stock: 21,
    soldCount: 64,
    rating: 4.7,
    numReviews: 16,
    isFeatured: false,
    description: 'Room-sensing spatial audio smart speaker with high-excursion woofer and Matter hub.',
    images: [{ url: 'https://images.unsplash.com/photo-1589003077984-894e133dabab?auto=format&fit=crop&w=800&q=80', alt: 'Apple HomePod' }],
    specifications: { Audio: '4" Woofer + 5 Tweeter Array', Connectivity: 'Wi-Fi, Thread, Matter, AirPlay 2', Sensors: 'Temperature & Humidity' },
    variants: [{ name: 'Color', options: ['Midnight', 'White'] }],
  },
];

const couponsData = [
  {
    code: 'TECH10',
    discountType: 'percentage',
    discountValue: 10,
    minimumOrderAmount: 20000,
    maximumDiscount: 15000,
    expiryDate: new Date('2027-12-31T23:59:59Z'),
    usageLimit: 500,
    isActive: true,
  },
  {
    code: 'WELCOME2000',
    discountType: 'fixed',
    discountValue: 2000,
    minimumOrderAmount: 15000,
    maximumDiscount: null,
    expiryDate: new Date('2027-12-31T23:59:59Z'),
    usageLimit: 500,
    isActive: true,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    // 1. Seed Admin User from Environment Variables
    const adminEmail = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD;
    const adminName = process.env.ADMIN_NAME || 'Store Administrator';

    if (adminEmail && adminPassword) {
      const existingAdmin = await User.findOne({ email: adminEmail });
      if (!existingAdmin) {
        if (adminPassword.length < 6) {
          console.warn(
            'Warning: ADMIN_PASSWORD is shorter than 6 characters. Consider using a stronger password in production.'
          );
        }
        const adminUser = new User({
          name: adminName,
          email: adminEmail,
          phone: '+92 42 111-832-478',
          password: adminPassword,
          role: 'admin',
          isActive: true,
        });
        await adminUser.save({ validateBeforeSave: false });
        console.log(`Admin user created: ${adminEmail}`);
      } else {
        console.log(`Admin user already exists: ${adminEmail}`);
      }
    } else {
      console.warn('ADMIN_EMAIL or ADMIN_PASSWORD not set in .env; skipping admin seed.');
    }

    // 2. Seed Categories
    const categoryMap = {};
    for (const cat of categoriesData) {
      const doc = await Category.findOneAndUpdate(
        { slug: cat.slug },
        { $set: cat },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
      );
      categoryMap[cat.slug] = doc._id;
    }
    console.log(`Seeded ${Object.keys(categoryMap).length} categories.`);

    // 3. Seed Products (PKR pricing)
    let productCount = 0;
    for (const item of productsData) {
      const { categorySlug, ...rest } = item;
      const categoryId = categoryMap[categorySlug];
      if (!categoryId) continue;

      await Product.findOneAndUpdate(
        { SKU: rest.SKU },
        { $set: { ...rest, category: categoryId } },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
      );
      productCount += 1;
    }
    console.log(`Seeded ${productCount} products (PKR pricing).`);

    // 4. Seed Sample Coupons
    for (const c of couponsData) {
      await Coupon.findOneAndUpdate(
        { code: c.code },
        { $setOnInsert: c },
        { upsert: true, returnDocument: 'after' }
      );
    }
    console.log(`Seeded ${couponsData.length} sample promo coupons (TECH10, WELCOME2000).`);

    // 5. Seed Sample Active Promotions (idempotent by title)
    const flashProducts = await Product.find({
      SKU: { $in: ['TS-GAM-001', 'TS-AUD-001', 'TS-AUD-002', 'TS-ACC-001'] },
    }).select('_id');
    const flagshipProducts = await Product.find({
      SKU: { $in: ['TS-PHN-001', 'TS-LAP-001', 'TS-MON-001'] },
    }).select('_id');

    const now = new Date();
    const inThirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const samplePromotions = [
      {
        title: 'Gaming & Audio Flash Sale',
        description: 'Save 15% on PlayStation 5 Slim, Sony WH-1000XM5, AirPods Pro 2, and Logitech MX Master 3S with nationwide COD.',
        badgeLabel: 'FLASH SALE',
        discountType: 'percentage',
        discountValue: 15,
        products: flashProducts.map((p) => p._id),
        showOnHomepage: true,
        startDate: new Date(now.getTime() - 24 * 60 * 60 * 1000),
        endDate: inThirtyDays,
        isActive: true,
      },
      {
        title: 'Flagship Tech Limited Offer',
        description: 'Flat Rs. 25,000 off selected flagship smartphones, M4 MacBooks, and 4K Nano IPS monitors.',
        badgeLabel: 'LIMITED TIME OFFER',
        discountType: 'fixed',
        discountValue: 25000,
        products: flagshipProducts.map((p) => p._id),
        showOnHomepage: true,
        startDate: new Date(now.getTime() - 24 * 60 * 60 * 1000),
        endDate: inThirtyDays,
        isActive: true,
      },
    ];

    for (const promo of samplePromotions) {
      if (promo.products.length > 0) {
        await Promotion.findOneAndUpdate(
          { title: promo.title },
          { $setOnInsert: promo },
          { upsert: true, returnDocument: 'after' }
        );
      }
    }
    console.log(`Seeded ${samplePromotions.length} sample active promotions.`);

    console.log('Database seeding completed successfully!');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
