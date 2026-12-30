import { useState, useEffect, useId } from 'react';
import { Row, Col, Button, Badge, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { FiShoppingCart, FiHeart, FiExternalLink, FiCheck, FiX } from 'react-icons/fi';
import ProductCard from './ProductCard';
import SkeletonProductGrid from './SkeletonProductGrid';
import EmptyState from './EmptyState';
import PriceDisplay from './PriceDisplay';
import Rating from './Rating';

function ProductGrid({
  products = [],
  loading = false,
  skeletonCount = 8,
  onAddToCart,
  onToggleWishlist,
  wishlistIds = [],
  emptyTitle = 'No products found',
  emptyMessage = 'Try adjusting your search or filter criteria.',
}) {
  const gridId = useId();
  const [expanded, setExpanded] = useState(null); // { product, layoutId }
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
    const handleKey = (e) => {
      if (e.key === 'Escape') setExpanded(null);
    };
    if (expanded) {
      document.addEventListener('keydown', handleKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [expanded]);

  if (loading) {
    return <SkeletonProductGrid count={skeletonCount} />;
  }

  if (!products.length) {
    return <EmptyState title={emptyTitle} message={emptyMessage} />;
  }

  const activeProduct = expanded?.product;
  const activeLayoutId = expanded?.layoutId;
  const activeInStock = activeProduct ? activeProduct.stock > 0 : false;
  const activeImage =
    activeProduct?.images?.[0]?.url ||
    'https://placehold.co/800x600/f1f5f9/475569?text=TechStore';
  const activeSpecs = Object.entries(activeProduct?.specifications || {}).slice(0, 5);

  return (
    <>
      <Row className="g-4">
        {products.map((product) => (
          <Col key={product._id} xs={12} sm={6} md={4} lg={3}>
            <ProductCard
              product={product}
              layoutPrefix={gridId}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
              onExpand={setExpanded}
              isWishlisted={wishlistIds.includes(product._id)}
            />
          </Col>
        ))}
      </Row>

      {/* Shared-Element Morphing Expandable Detail Overlay (motion/react layoutId) */}
      <AnimatePresence>
        {expanded && activeProduct && (
          <motion.div
            className="ts-expand-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExpanded(null)}
          >
            <motion.div
              layoutId={activeLayoutId}
              className="ts-expand-modal"
              onClick={(e) => e.stopPropagation()}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            >
              <button
                type="button"
                className="ts-expand-close"
                aria-label="Close product preview"
                onClick={() => setExpanded(null)}
              >
                <FiX size={18} />
              </button>

              {/* Left Half: Morphing Product Image */}
              <div
                className="position-relative bg-light flex-shrink-0"
                style={{ width: '100%', maxWidth: 460, minHeight: 240 }}
              >
                <motion.img
                  layoutId={`image-${activeLayoutId}`}
                  src={activeImage}
                  alt={activeProduct.name}
                  className="w-100 h-100"
                  style={{ objectFit: 'cover' }}
                />
              </div>

              {/* Right Half: Morphing Details & Actions */}
              <div className="p-4 p-md-5 flex-grow-1 d-flex flex-column overflow-auto">
                <motion.span
                  layoutId={`brand-${activeLayoutId}`}
                  className="text-primary small fw-bold text-uppercase mb-1"
                >
                  {activeProduct.brand}
                </motion.span>

                <motion.h3
                  layoutId={`title-${activeLayoutId}`}
                  className="h4 fw-bold text-dark mb-2 pb-2 border-bottom"
                >
                  {activeProduct.name}
                </motion.h3>

                <motion.div
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ delay: 0.12, duration: 0.24 }}
                  className="d-flex flex-column flex-grow-1"
                >
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <Rating
                      value={activeProduct.rating}
                      numReviews={activeProduct.numReviews}
                      size={15}
                    />
                    <Badge bg={activeInStock ? 'success' : 'secondary'} className="fw-normal">
                      {activeInStock ? (
                        <>
                          <FiCheck className="me-1" /> In Stock ({activeProduct.stock})
                        </>
                      ) : (
                        'Out of Stock'
                      )}
                    </Badge>
                  </div>

                  <div className="mb-3">
                    <PriceDisplay
                      price={activeProduct.price}
                      discountPrice={activeProduct.discountPrice}
                      size="lg"
                    />
                  </div>

                  <p className="text-muted small mb-3">{activeProduct.description}</p>

                  {activeSpecs.length > 0 && (
                    <div className="bg-light rounded-3 p-3 mb-4 small">
                      <div className="fw-semibold text-dark mb-2">Key Specifications</div>
                      {activeSpecs.map(([k, v]) => (
                        <div
                          key={k}
                          className="d-flex justify-content-between py-1 border-bottom border-white"
                        >
                          <span className="text-muted">{k}</span>
                          <span className="fw-medium text-dark text-end">{v}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto">
                    <div className="d-flex align-items-center gap-2 mb-3">
                      <Form.Control
                        type="number"
                        size="sm"
                        min={1}
                        max={Math.max(1, activeProduct.stock)}
                        value={qty}
                        disabled={!activeInStock}
                        onChange={(e) =>
                          setQty(
                            Math.max(
                              1,
                              Math.min(activeProduct.stock, Number(e.target.value) || 1)
                            )
                          )
                        }
                        style={{ width: 72 }}
                      />
                      <Button
                        variant="primary"
                        className="flex-grow-1 d-inline-flex align-items-center justify-content-center gap-2"
                        disabled={!activeInStock}
                        onClick={() => {
                          if (onAddToCart) onAddToCart(activeProduct, qty);
                          setExpanded(null);
                        }}
                      >
                        <FiShoppingCart size={16} />
                        <span>Add to Cart</span>
                      </Button>
                      {onToggleWishlist && (
                        <Button
                          variant={
                            wishlistIds.includes(activeProduct._id)
                              ? 'danger'
                              : 'outline-secondary'
                          }
                          onClick={() => onToggleWishlist(activeProduct._id)}
                          aria-label="Toggle wishlist"
                        >
                          <FiHeart size={16} />
                        </Button>
                      )}
                    </div>

                    <Button
                      as={Link}
                      to={`/products/${activeProduct._id}`}
                      variant="outline-navy"
                      size="sm"
                      className="w-100 d-inline-flex align-items-center justify-content-center gap-2"
                      onClick={() => setExpanded(null)}
                    >
                      <span>Open Full Product Page &amp; Verified Reviews</span>
                      <FiExternalLink size={14} />
                    </Button>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default ProductGrid;
