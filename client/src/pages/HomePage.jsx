import { useEffect, useState } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Badge,
  Form,
  InputGroup,
} from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { toast } from 'react-toastify';
import {
  FiArrowRight,
  FiTruck,
  FiShield,
  FiHeadphones,
  FiMail,
  FiShoppingCart,
  FiZap,
} from 'react-icons/fi';
import api from '../services/api';
import { useCart } from '../hooks/useCart';
import CategoryCard from '../components/CategoryCard';
import ProductGrid from '../components/ProductGrid';
import SkeletonProductGrid from '../components/SkeletonProductGrid';
import PriceDisplay from '../components/PriceDisplay';
import Rating from '../components/Rating';

const TOP_BRANDS = ['Apple', 'Samsung', 'Sony', 'Dell', 'ASUS', 'Logitech', 'Canon', 'LG', 'Bose'];

function HomePage() {
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const [categories, setCategories] = useState([]);
  const [activePromotions, setActivePromotions] = useState([]);
  const [collections, setCollections] = useState({
    bestSellers: [],
    latestArrivals: [],
    specialOffers: [],
    recommended: [],
  });
  const [activeTab, setActiveTab] = useState('bestSellers');
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('techstore_recently_viewed');
      if (raw) setRecentlyViewed(JSON.parse(raw).slice(0, 4));
    } catch {
      setRecentlyViewed([]);
    }
  }, []);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [catRes, featRes, promoRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products/featured'),
          api.get('/promotions/active').catch(() => ({ data: { promotions: [] } })),
        ]);
        setCategories(catRes.data.categories || []);
        setActivePromotions(
          (promoRes.data.promotions || []).filter((p) => p.showOnHomepage)
        );
        setCollections({
          bestSellers: featRes.data.bestSellers || [],
          latestArrivals: featRes.data.latestArrivals || [],
          specialOffers: featRes.data.specialOffers || [],
          recommended: featRes.data.recommended || [],
        });
      } catch {
        toast.error('Failed to load storefront data');
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  const spotlightProducts = collections.recommended.slice(0, 4);

  useEffect(() => {
    if (spotlightProducts.length <= 1) return undefined;
    const interval = setInterval(() => {
      setSpotlightIndex((prev) => (prev + 1) % spotlightProducts.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [spotlightProducts.length]);

  const currentSpotlight = spotlightProducts[spotlightIndex];

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      const { data } = await api.post('/newsletter/subscribe', {
        email: newsletterEmail,
      });
      toast.success(data.message);
      setNewsletterEmail('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Subscription failed');
    } finally {
      setSubscribing(false);
    }
  };

  const tabItems = [
    { key: 'bestSellers', label: 'Best Sellers', link: '/products?sort=popular' },
    { key: 'specialOffers', label: 'Special Offers', link: '/products?onSale=true' },
    { key: 'latestArrivals', label: 'Latest Arrivals', link: '/products?sort=newest' },
    { key: 'recommended', label: 'Recommended', link: '/products?featured=true' },
  ];

  const activeProducts = (collections[activeTab] || []).slice(0, 8);
  const activeTabMeta = tabItems.find((t) => t.key === activeTab) || tabItems[0];

  return (
    <>
      {/* Interactive Hero Banner */}
      <section className="ts-hero py-5 text-white">
        <div className="ts-hero-glow" />
        <Container className="py-3 py-lg-4 position-relative">
          <Row className="align-items-center g-4">
            <Col lg={7} className="ts-fade-up">
              <Badge
                bg="primary"
                className="mb-3 px-3 py-2 fw-medium d-inline-flex align-items-center gap-1"
              >
                <FiZap size={14} /> Official Electronics &bull; Nationwide COD
              </Badge>
              <h1 className="display-5 fw-bold mb-3">
                Next-Generation Tech, Delivered Across Pakistan.
              </h1>
              <p className="lead text-light opacity-75 mb-4">
                Shop PTA-approved smartphones, M4 MacBooks, gaming rigs, and studio audio
                with Cash on Delivery and official manufacturer warranty.
              </p>
              <div className="d-flex flex-wrap gap-3 mb-4">
                <Button as={Link} to="/products" variant="primary" size="lg" className="px-4">
                  Shop All Products
                </Button>
                <Button
                  as={Link}
                  to="/products?onSale=true"
                  variant="outline-light"
                  size="lg"
                >
                  Explore Deals
                </Button>
              </div>
              <div className="d-flex flex-wrap gap-4 small text-light opacity-75 pt-2">
                <span className="d-inline-flex align-items-center gap-2">
                  <FiTruck className="text-info" /> Free Shipping Over Rs. 50,000
                </span>
                <span className="d-inline-flex align-items-center gap-2">
                  <FiShield className="text-info" /> 100% Genuine Warranty
                </span>
                <span className="d-inline-flex align-items-center gap-2">
                  <FiHeadphones className="text-info" /> Lahore Support Team
                </span>
              </div>
            </Col>

            {/* Live Featured Product Spotlight Switcher */}
            <Col lg={5}>
              {currentSpotlight ? (
                <div className="ts-spotlight-card p-3 p-md-4 ts-fade-up" key={currentSpotlight._id}>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <Badge bg="info" text="dark" className="fw-semibold">
                      Featured Spotlight
                    </Badge>
                    <div className="d-flex gap-1">
                      {spotlightProducts.map((p, idx) => (
                        <button
                          key={p._id}
                          type="button"
                          aria-label={`Spotlight ${idx + 1}`}
                          onClick={() => setSpotlightIndex(idx)}
                          className="border-0 rounded-pill p-0"
                          style={{
                            width: idx === spotlightIndex ? 22 : 8,
                            height: 8,
                            backgroundColor:
                              idx === spotlightIndex ? '#38bdf8' : 'rgba(255,255,255,0.3)',
                            transition: 'all 0.25s ease',
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <Link to={`/products/${currentSpotlight._id}`} className="d-block mb-3">
                    <div
                      className="rounded-3 overflow-hidden bg-dark"
                      style={{ aspectRatio: '16 / 10' }}
                    >
                      <img
                        src={currentSpotlight.images?.[0]?.url}
                        alt={currentSpotlight.name}
                        className="w-100 h-100"
                        style={{ objectFit: 'cover' }}
                      />
                    </div>
                  </Link>

                  <div className="small text-info fw-semibold text-uppercase mb-1">
                    {currentSpotlight.brand}
                  </div>
                  <h5 className="fw-bold text-white mb-2 text-truncate">
                    {currentSpotlight.name}
                  </h5>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div className="bg-white rounded-2 px-2 py-1">
                      <PriceDisplay
                        price={currentSpotlight.price}
                        discountPrice={currentSpotlight.discountPrice}
                        size="sm"
                      />
                    </div>
                    <Rating value={currentSpotlight.rating} size={13} />
                  </div>

                  <div className="d-flex gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      className="flex-grow-1 d-inline-flex align-items-center justify-content-center gap-1"
                      onClick={() => addToCart(currentSpotlight, 1)}
                    >
                      <FiShoppingCart size={14} /> Add to Cart
                    </Button>
                    <Button
                      as={Link}
                      to={`/products/${currentSpotlight._id}`}
                      variant="outline-light"
                      size="sm"
                    >
                      Details
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="ts-spotlight-card p-4">
                  <div className="ts-skeleton mb-3" style={{ height: 180 }} />
                  <div className="ts-skeleton mb-2" style={{ height: 20, width: '70%' }} />
                  <div className="ts-skeleton" style={{ height: 34, width: '100%' }} />
                </div>
              )}
            </Col>
          </Row>
        </Container>
      </section>

      {/* Shop by Top Brands Strip */}
      <section className="py-3 bg-white border-bottom">
        <Container>
          <div className="d-flex align-items-center gap-2 overflow-auto py-1">
            <span className="small text-muted fw-semibold text-nowrap me-2">Top Brands:</span>
            {TOP_BRANDS.map((brand) => (
              <Link
                key={brand}
                to={`/products?brand=${encodeURIComponent(brand)}`}
                className="ts-brand-pill text-nowrap"
              >
                {brand}
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Featured Categories */}
      <section className="py-5">
        <Container>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="h4 fw-bold mb-0">Shop by Category</h2>
            <Link to="/products" className="small fw-semibold d-inline-flex align-items-center gap-1">
              All Categories <FiArrowRight size={14} />
            </Link>
          </div>
          {loading ? (
            <SkeletonProductGrid count={4} />
          ) : (
            <Row className="g-3 ts-fade-up">
              {categories.map((cat) => (
                <Col key={cat._id} xs={6} sm={4} md={3} lg={2}>
                  <CategoryCard category={cat} />
                </Col>
              ))}
            </Row>
          )}
        </Container>
      </section>

      {/* Interactive Tabbed Product Showcase */}
      <section className="py-4">
        <Container>
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
            <div className="ts-segment-group flex-wrap">
              {tabItems.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className={`ts-segment-btn ${activeTab === tab.key ? 'is-active' : ''}`}
                  onClick={() => setActiveTab(tab.key)}
                >
                  {activeTab === tab.key && (
                    <motion.span
                      layoutId="home-showcase-pill"
                      className="ts-segment-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    />
                  )}
                  {tab.label}
                </button>
              ))}
            </div>

            <Link
              to={activeTabMeta.link}
              className="small fw-semibold d-inline-flex align-items-center gap-1"
            >
              View All {activeTabMeta.label} <FiArrowRight size={14} />
            </Link>
          </div>

          <ProductGrid
            key={activeTab}
            products={activeProducts}
            loading={loading}
            skeletonCount={8}
            onAddToCart={addToCart}
            onToggleWishlist={toggleWishlist}
            wishlistIds={wishlistIds}
          />
        </Container>
      </section>

      {/* Dynamic Promotional Campaigns & Banners */}
      {activePromotions.length > 0 && (
        <section className="py-4">
          <Container>
            <Row className="g-3">
              {activePromotions.slice(0, 2).map((promo, idx) => (
                <Col key={promo._id} lg={activePromotions.length === 1 ? 12 : 6}>
                  <Card
                    className="border-0 text-white p-4 h-100 overflow-hidden position-relative"
                    style={{
                      background:
                        idx % 2 === 0
                          ? 'linear-gradient(125deg, #0f172a 0%, #1d4ed8 100%)'
                          : 'linear-gradient(125deg, #1e1b4b 0%, #0369a1 100%)',
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <Badge bg="warning" text="dark" className="fw-bold px-2 py-1">
                        {promo.badgeLabel}
                      </Badge>
                      <small className="text-light opacity-75">
                        Ends{' '}
                        {new Date(promo.endDate).toLocaleDateString('en-PK', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </small>
                    </div>
                    <h3 className="h4 fw-bold mb-2">{promo.title}</h3>
                    <p className="small text-light opacity-75 mb-3 flex-grow-1">
                      {promo.description}
                    </p>
                    <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                      <span className="fw-bold text-info">
                        {promo.discountType === 'percentage'
                          ? `Save ${promo.discountValue}% OFF`
                          : `Flat Rs. ${Number(promo.discountValue).toLocaleString()} OFF`}
                      </span>
                      <Button
                        as={Link}
                        to="/products?onSale=true"
                        variant="light"
                        size="sm"
                        className="fw-semibold"
                      >
                        Shop Offer
                      </Button>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          </Container>
        </section>
      )}

      {/* Recently Viewed Products */}
      {recentlyViewed.length > 0 && (
        <section className="py-4">
          <Container>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2 className="h4 fw-bold mb-0">Recently Viewed</h2>
              <Link
                to="/products"
                className="small fw-semibold d-inline-flex align-items-center gap-1"
              >
                Continue Shopping <FiArrowRight size={14} />
              </Link>
            </div>
            <ProductGrid
              products={recentlyViewed}
              onAddToCart={addToCart}
              onToggleWishlist={toggleWishlist}
              wishlistIds={wishlistIds}
            />
          </Container>
        </section>
      )}

      {/* Newsletter Section */}
      <section className="py-5 bg-white border-top mt-4">
        <Container style={{ maxWidth: 640 }} className="text-center">
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
            style={{ width: 52, height: 52, backgroundColor: '#eff6ff', color: '#2563eb' }}
          >
            <FiMail size={24} />
          </div>
          <h3 className="h4 fw-bold mb-2">Stay Updated on Tech Deals</h3>
          <p className="text-muted small mb-4">
            Subscribe to our newsletter for new product launches, exclusive PKR promo codes, and restock alerts.
          </p>
          <Form onSubmit={handleNewsletterSubmit}>
            <InputGroup>
              <Form.Control
                type="email"
                required
                placeholder="Enter your email address"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
              />
              <Button type="submit" variant="primary" disabled={subscribing}>
                {subscribing ? 'Subscribing...' : 'Subscribe'}
              </Button>
            </InputGroup>
          </Form>
        </Container>
      </section>
    </>
  );
}

export default HomePage;
