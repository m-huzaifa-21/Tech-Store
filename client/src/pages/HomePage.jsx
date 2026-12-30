import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Badge, Form, InputGroup } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiArrowRight, FiTruck, FiShield, FiHeadphones, FiMail } from 'react-icons/fi';
import api from '../services/api';
import { useCart } from '../hooks/useCart';
import CategoryCard from '../components/CategoryCard';
import ProductGrid from '../components/ProductGrid';
import LoadingSpinner from '../components/LoadingSpinner';

function HomePage() {
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState({
    bestSellers: [],
    latestArrivals: [],
    specialOffers: [],
    recommended: [],
  });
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
        const [catRes, featRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products/featured'),
        ]);
        setCategories(catRes.data.categories || []);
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

  return (
    <>
      {/* Hero Banner */}
      <section
        className="py-5 text-white"
        style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)' }}
      >
        <Container className="py-4">
          <Row className="align-items-center g-4">
            <Col lg={7}>
              <Badge bg="primary" className="mb-3 px-3 py-2 fw-medium">
                New Season Electronics
              </Badge>
              <h1 className="display-5 fw-bold mb-3">
                Next-Generation Tech, Delivered to Your Door.
              </h1>
              <p className="lead text-light opacity-75 mb-4">
                Shop genuine smartphones, laptops, gaming gear, and studio audio
                with nationwide Cash on Delivery.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Button as={Link} to="/products" variant="primary" size="lg">
                  Shop All Products
                </Button>
                <Button
                  as={Link}
                  to="/products?onSale=true"
                  variant="outline-light"
                  size="lg"
                >
                  View Special Offers
                </Button>
              </div>
            </Col>
            <Col lg={5}>
              <Row className="g-3">
                <Col sm={12}>
                  <Card className="bg-white bg-opacity-10 border-0 text-white p-3">
                    <div className="d-flex align-items-center gap-3">
                      <FiTruck size={26} className="text-info flex-shrink-0" />
                      <div>
                        <div className="fw-semibold">Cash on Delivery</div>
                        <small className="text-light opacity-75">
                          Pay securely at your doorstep when your order arrives
                        </small>
                      </div>
                    </div>
                  </Card>
                </Col>
                <Col sm={6}>
                  <Card className="bg-white bg-opacity-10 border-0 text-white p-3 h-100">
                    <FiShield size={22} className="text-info mb-2" />
                    <div className="fw-semibold small">Genuine Warranty</div>
                    <small className="text-light opacity-75">Authorized brands</small>
                  </Card>
                </Col>
                <Col sm={6}>
                  <Card className="bg-white bg-opacity-10 border-0 text-white p-3 h-100">
                    <FiHeadphones size={22} className="text-info mb-2" />
                    <div className="fw-semibold small">Tech Support</div>
                    <small className="text-light opacity-75">Dedicated assistance</small>
                  </Card>
                </Col>
              </Row>
            </Col>
          </Row>
        </Container>
      </section>

      {loading ? (
        <LoadingSpinner message="Loading TechStore catalog..." />
      ) : (
        <>
          {/* Featured Categories */}
          <section className="py-5">
            <Container>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="h4 fw-bold mb-0">Shop by Category</h2>
                <Link to="/products" className="small fw-semibold d-inline-flex align-items-center gap-1">
                  All Categories <FiArrowRight size={14} />
                </Link>
              </div>
              <Row className="g-3">
                {categories.map((cat) => (
                  <Col key={cat._id} xs={6} sm={4} md={3} lg={2}>
                    <CategoryCard category={cat} />
                  </Col>
                ))}
              </Row>
            </Container>
          </section>

          {/* Best Sellers */}
          <section className="py-4">
            <Container>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="h4 fw-bold mb-0">Best-Selling Products</h2>
                <Link
                  to="/products?sort=popular"
                  className="small fw-semibold d-inline-flex align-items-center gap-1"
                >
                  View All <FiArrowRight size={14} />
                </Link>
              </div>
              <ProductGrid
                products={collections.bestSellers.slice(0, 4)}
                onAddToCart={addToCart}
                onToggleWishlist={toggleWishlist}
                wishlistIds={wishlistIds}
              />
            </Container>
          </section>

          {/* Special Offers */}
          <section className="py-4">
            <Container>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="h4 fw-bold mb-0">Special Offers</h2>
                <Link
                  to="/products?onSale=true"
                  className="small fw-semibold d-inline-flex align-items-center gap-1"
                >
                  All Deals <FiArrowRight size={14} />
                </Link>
              </div>
              <ProductGrid
                products={collections.specialOffers.slice(0, 4)}
                onAddToCart={addToCart}
                onToggleWishlist={toggleWishlist}
                wishlistIds={wishlistIds}
              />
            </Container>
          </section>

          {/* Promotional Banner */}
          <section className="py-4">
            <Container>
              <Card
                className="border-0 text-white p-4 p-md-5"
                style={{ backgroundColor: '#0f172a' }}
              >
                <Row className="align-items-center g-3">
                  <Col md={8}>
                    <Badge bg="primary" className="mb-2">
                      Upgrade Your Setup
                    </Badge>
                    <h3 className="fw-bold mb-2">
                      Build Your Ultimate Workstation &amp; Gaming Rig
                    </h3>
                    <p className="text-light opacity-75 mb-0">
                      Explore 4K OLED monitors, mechanical keyboards, and flagship laptops.
                    </p>
                  </Col>
                  <Col md={4} className="text-md-end">
                    <Button as={Link} to="/products?category=laptops" variant="primary" size="lg">
                      Explore Laptops
                    </Button>
                  </Col>
                </Row>
              </Card>
            </Container>
          </section>

          {/* Latest Arrivals */}
          <section className="py-4">
            <Container>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="h4 fw-bold mb-0">Latest Arrivals</h2>
                <Link
                  to="/products?sort=newest"
                  className="small fw-semibold d-inline-flex align-items-center gap-1"
                >
                  View All <FiArrowRight size={14} />
                </Link>
              </div>
              <ProductGrid
                products={collections.latestArrivals.slice(0, 4)}
                onAddToCart={addToCart}
                onToggleWishlist={toggleWishlist}
                wishlistIds={wishlistIds}
              />
            </Container>
          </section>

          {/* Recommended Products */}
          <section className="py-4">
            <Container>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="h4 fw-bold mb-0">Recommended for You</h2>
                <Link
                  to="/products?featured=true"
                  className="small fw-semibold d-inline-flex align-items-center gap-1"
                >
                  View All <FiArrowRight size={14} />
                </Link>
              </div>
              <ProductGrid
                products={collections.recommended.slice(0, 4)}
                onAddToCart={addToCart}
                onToggleWishlist={toggleWishlist}
                wishlistIds={wishlistIds}
              />
            </Container>
          </section>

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
        </>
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
            Subscribe to our newsletter for new product launches, exclusive discount codes, and restock alerts.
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
