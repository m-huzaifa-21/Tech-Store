import { useEffect, useState, useCallback } from 'react';
import { Container, Row, Col, Card, Button, Badge, Table, Form, Alert } from 'react-bootstrap';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'react-toastify';
import { FiShoppingCart, FiHeart, FiCheck, FiTruck, FiCheckCircle } from 'react-icons/fi';
import api from '../services/api';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import Breadcrumbs from '../components/Breadcrumbs';
import PriceDisplay from '../components/PriceDisplay';
import Rating from '../components/Rating';
import ProductGrid from '../components/ProductGrid';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import PageTransition from '../components/PageTransition';

const RECENTLY_VIEWED_KEY = 'techstore_recently_viewed';

const saveRecentlyViewed = (product) => {
  try {
    const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const filtered = list.filter((p) => p._id !== product._id);
    const compact = {
      _id: product._id,
      name: product.name,
      brand: product.brand,
      price: product.price,
      discountPrice: product.discountPrice,
      images: product.images,
      rating: product.rating,
      numReviews: product.numReviews,
      stock: product.stock,
    };
    const next = [compact, ...filtered].slice(0, 8);
    localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
};

function ProductDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart, toggleWishlist, wishlistIds } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewEligibility, setReviewEligibility] = useState({ canReview: false, reason: '' });
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariants, setSelectedVariants] = useState({});

  const loadReviewsAndEligibility = useCallback(
    async (productId) => {
      try {
        const revRes = await api.get(`/reviews/product/${productId}`);
        setReviews(revRes.data.reviews || []);
      } catch {
        setReviews([]);
      }

      if (user) {
        try {
          const eligRes = await api.get(`/reviews/can-review/${productId}`);
          setReviewEligibility(eligRes.data);
        } catch {
          setReviewEligibility({ canReview: false, reason: '' });
        }
      } else {
        setReviewEligibility({
          canReview: false,
          reason: 'Sign in after receiving a delivered order to write a verified review.',
        });
      }
    },
    [user]
  );

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.product);
        setRelated(data.relatedProducts || []);
        setSelectedImage(0);
        setQuantity(1);

        const initialVariants = {};
        (data.product.variants || []).forEach((v) => {
          if (v.options?.length) initialVariants[v.name] = v.options[0];
        });
        setSelectedVariants(initialVariants);

        const recentList = saveRecentlyViewed(data.product);
        setRecentlyViewed(recentList.filter((p) => p._id !== data.product._id).slice(0, 4));

        await loadReviewsAndEligibility(data.product._id);
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
    window.scrollTo(0, 0);
  }, [id, loadReviewsAndEligibility]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!product) return;
    setSubmittingReview(true);
    try {
      const { data } = await api.post('/reviews', {
        productId: product._id,
        rating: Number(reviewForm.rating),
        title: reviewForm.title,
        comment: reviewForm.comment,
      });
      toast.success(data.message);
      setReviewForm({ rating: 5, title: '', comment: '' });
      // Refresh product rating and reviews
      const prodRes = await api.get(`/products/${product._id}`);
      setProduct(prodRes.data.product);
      await loadReviewsAndEligibility(product._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading product details..." fullHeight />;

  if (!product) {
    return (
      <Container className="py-5">
        <EmptyState
          title="Product Not Found"
          message="This product may no longer be available."
          actionLabel="Browse Products"
          actionTo="/products"
        />
      </Container>
    );
  }

  const images =
    product.images?.length > 0
      ? product.images
      : [{ url: 'https://placehold.co/800x600/f1f5f9/475569?text=TechStore', alt: product.name }];

  const specsEntries = Object.entries(product.specifications || {});
  const inStock = product.stock > 0;

  return (
    <PageTransition>
    <Container className="py-4">
      <Breadcrumbs
        items={[
          { label: 'Products', to: '/products' },
          ...(product.category
            ? [{ label: product.category.name, to: `/products?category=${product.category.slug}` }]
            : []),
          { label: product.name },
        ]}
      />

      <Card className="p-3 p-md-4 mb-4">
        <Row className="g-4">
          {/* Image Gallery with Smooth Crossfade */}
          <Col lg={6}>
            <div
              className="rounded-3 overflow-hidden bg-light d-flex align-items-center justify-content-center mb-3 position-relative"
              style={{ aspectRatio: '4 / 3' }}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedImage}
                  src={images[selectedImage]?.url}
                  alt={images[selectedImage]?.alt || product.name}
                  initial={{ opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className="w-100 h-100"
                  style={{ objectFit: 'cover' }}
                />
              </AnimatePresence>
            </div>
            {images.length > 1 && (
              <div className="d-flex gap-2 overflow-auto">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`p-0 border rounded-2 overflow-hidden bg-light ${
                      idx === selectedImage ? 'border-primary border-2' : ''
                    }`}
                    style={{ width: 72, height: 56, flexShrink: 0 }}
                  >
                    <img
                      src={img.url}
                      alt={img.alt || product.name}
                      className="w-100 h-100"
                      style={{ objectFit: 'cover' }}
                    />
                  </button>
                ))}
              </div>
            )}
          </Col>

          {/* Product Info */}
          <Col lg={6}>
            <div className="d-flex align-items-center gap-2 mb-2">
              <Badge bg="light" text="dark" className="border text-uppercase">
                {product.brand}
              </Badge>
              {product.category && (
                <Link
                  to={`/products?category=${product.category.slug}`}
                  className="small text-muted"
                >
                  {product.category.name}
                </Link>
              )}
            </div>

            <h1 className="h3 fw-bold mb-2">{product.name}</h1>

            <div className="d-flex align-items-center gap-3 mb-3">
              <Rating value={product.rating} numReviews={product.numReviews} size={16} />
              <span className="text-muted small">SKU: {product.SKU}</span>
            </div>

            <div className="mb-3">
              {product.activePromotion && (
                <div className="d-inline-flex align-items-center flex-wrap gap-2 mb-2">
                  <Badge bg="warning" text="dark" className="px-2 py-1 fw-bold">
                    {product.activePromotion.badgeLabel}
                  </Badge>
                  <span className="small fw-semibold text-primary">
                    {product.activePromotion.title}
                  </span>
                  <span className="small text-muted">
                    &bull; Ends{' '}
                    {new Date(product.activePromotion.endDate).toLocaleDateString('en-PK', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              )}
              <PriceDisplay
                price={product.price}
                discountPrice={product.discountPrice}
                size="lg"
              />
            </div>

            <p className="text-muted mb-4">{product.description}</p>

            {/* Stock Status */}
            <div className="mb-3">
              {inStock ? (
                <Badge bg="success" className="px-3 py-2 fw-normal">
                  <FiCheck className="me-1" /> In Stock ({product.stock} available)
                </Badge>
              ) : (
                <Badge bg="secondary" className="px-3 py-2 fw-normal">
                  Out of Stock
                </Badge>
              )}
            </div>

            {/* Variants */}
            {(product.variants || []).map((variant) => (
              <div key={variant.name} className="mb-3">
                <div className="small fw-semibold mb-2">{variant.name}:</div>
                <div className="d-flex flex-wrap gap-2">
                  {variant.options.map((opt) => (
                    <Button
                      key={opt}
                      size="sm"
                      variant={
                        selectedVariants[variant.name] === opt
                          ? 'primary'
                          : 'outline-secondary'
                      }
                      onClick={() =>
                        setSelectedVariants((prev) => ({ ...prev, [variant.name]: opt }))
                      }
                    >
                      {opt}
                    </Button>
                  ))}
                </div>
              </div>
            ))}

            {/* Quantity & Actions */}
            <div className="d-flex flex-wrap align-items-center gap-3 mt-4">
              <div className="d-flex align-items-center gap-2">
                <span className="small fw-semibold">Qty:</span>
                <Form.Control
                  type="number"
                  min={1}
                  max={Math.max(1, product.stock)}
                  value={quantity}
                  disabled={!inStock}
                  onChange={(e) => {
                    const val = Math.max(1, Math.min(product.stock, Number(e.target.value) || 1));
                    setQuantity(val);
                  }}
                  style={{ width: 80 }}
                />
              </div>

              <Button
                variant="primary"
                size="lg"
                disabled={!inStock}
                className="flex-grow-1 d-inline-flex align-items-center justify-content-center gap-2"
                onClick={() => addToCart(product, quantity, selectedVariants)}
              >
                <FiShoppingCart size={18} />
                <span>{inStock ? 'Add to Cart' : 'Out of Stock'}</span>
              </Button>

              <Button
                variant={wishlistIds.includes(product._id) ? 'danger' : 'outline-secondary'}
                size="lg"
                aria-label="Add to wishlist"
                onClick={() => toggleWishlist(product._id)}
              >
                <FiHeart size={18} />
              </Button>
            </div>

            <div className="mt-4 pt-3 border-top small text-muted d-flex align-items-center gap-2">
              <FiTruck size={16} className="text-primary" />
              <span>Cash on Delivery across Pakistan &bull; Official warranty included</span>
            </div>
          </Col>
        </Row>
      </Card>

      {/* Technical Specifications */}
      {specsEntries.length > 0 && (
        <Card className="p-4 mb-4">
          <h2 className="h5 fw-bold mb-3">Technical Specifications</h2>
          <Table striped bordered responsive className="mb-0 small">
            <tbody>
              {specsEntries.map(([key, value]) => (
                <tr key={key}>
                  <th style={{ width: '32%' }} className="bg-light text-dark">
                    {key}
                  </th>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}

      {/* Verified Customer Reviews */}
      <Card className="p-4 mb-4">
        <Row className="g-4">
          <Col lg={7}>
            <h2 className="h5 fw-bold mb-3">
              Customer Reviews ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="text-muted small mb-0">
                No verified customer reviews yet for this product.
              </p>
            ) : (
              <div className="d-flex flex-column gap-3">
                {reviews.map((rev) => (
                  <div key={rev._id} className="border-bottom pb-3">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <div className="d-flex align-items-center gap-2">
                        <Rating value={rev.rating} size={13} />
                        <span className="fw-semibold small">{rev.title}</span>
                      </div>
                      <small className="text-muted">
                        {new Date(rev.createdAt).toLocaleDateString('en-PK')}
                      </small>
                    </div>
                    <p className="small text-muted mb-1">{rev.comment}</p>
                    <div className="d-flex align-items-center gap-2 small">
                      <span className="fw-medium text-dark">{rev.user?.name || 'Customer'}</span>
                      <Badge bg="success" className="fw-normal d-inline-flex align-items-center gap-1">
                        <FiCheckCircle size={11} /> Verified Purchase
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Col>

          <Col lg={5}>
            <div className="bg-light rounded-3 p-3 p-md-4 h-100">
              <h5 className="h6 fw-bold mb-3">Write a Review</h5>
              {reviewEligibility.canReview ? (
                <Form onSubmit={handleReviewSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold">Rating</Form.Label>
                    <Form.Select
                      size="sm"
                      value={reviewForm.rating}
                      onChange={(e) =>
                        setReviewForm((p) => ({ ...p, rating: Number(e.target.value) }))
                      }
                    >
                      <option value={5}>5 - Excellent</option>
                      <option value={4}>4 - Very Good</option>
                      <option value={3}>3 - Good</option>
                      <option value={2}>2 - Fair</option>
                      <option value={1}>1 - Poor</option>
                    </Form.Select>
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold">Review Title *</Form.Label>
                    <Form.Control
                      size="sm"
                      required
                      minLength={3}
                      placeholder="Summarize your experience"
                      value={reviewForm.title}
                      onChange={(e) => setReviewForm((p) => ({ ...p, title: e.target.value }))}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold">Review Description *</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      size="sm"
                      required
                      minLength={5}
                      placeholder="Share performance, build quality, delivery experience..."
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm((p) => ({ ...p, comment: e.target.value }))}
                    />
                  </Form.Group>
                  <Button type="submit" variant="primary" size="sm" disabled={submittingReview}>
                    {submittingReview ? 'Submitting...' : 'Submit Verified Review'}
                  </Button>
                </Form>
              ) : (
                <Alert variant="secondary" className="small mb-0">
                  {reviewEligibility.reason ||
                    'Verified reviews are enabled once your order containing this item is marked Delivered.'}
                </Alert>
              )}
            </div>
          </Col>
        </Row>
      </Card>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-5">
          <h2 className="h4 fw-bold mb-4">Related Products</h2>
          <ProductGrid
            products={related}
            onAddToCart={addToCart}
            onToggleWishlist={toggleWishlist}
            wishlistIds={wishlistIds}
          />
        </section>
      )}

      {/* Recently Viewed Products */}
      {recentlyViewed.length > 0 && (
        <section className="mt-5">
          <h2 className="h4 fw-bold mb-4">Recently Viewed</h2>
          <ProductGrid
            products={recentlyViewed}
            onAddToCart={addToCart}
            onToggleWishlist={toggleWishlist}
            wishlistIds={wishlistIds}
          />
        </section>
      )}
    </Container>
    </PageTransition>
  );
}

export default ProductDetailsPage;
