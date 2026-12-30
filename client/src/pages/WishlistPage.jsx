import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { FiHeart, FiShoppingCart, FiTrash2 } from 'react-icons/fi';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import Breadcrumbs from '../components/Breadcrumbs';
import EmptyState from '../components/EmptyState';
import PriceDisplay from '../components/PriceDisplay';
import Rating from '../components/Rating';
import PageTransition from '../components/PageTransition';

function WishlistPage() {
  const { user } = useAuth();
  const { wishlist, toggleWishlist, moveWishlistToCart } = useCart();

  return (
    <PageTransition>
      <Container className="py-4">
        <Breadcrumbs items={[{ label: 'Wishlist' }]} />
        <div className="mb-4">
          <h1 className="h3 fw-bold mb-1">
            My Wishlist{' '}
            {wishlist.length > 0 && (
              <Badge bg="primary" pill className="fs-6 align-middle ms-1">
                {wishlist.length}
              </Badge>
            )}
          </h1>
          <p className="text-muted small mb-0">
            Save your favorite tech and move items straight to cart whenever you&apos;re ready
          </p>
        </div>

        {!user ? (
          <EmptyState
            icon={FiHeart}
            title="Sign in to view your wishlist"
            message="Create an account or sign in to save your favorite electronics across devices."
            actionLabel="Sign In"
            actionTo="/login"
          />
        ) : wishlist.length === 0 ? (
          <EmptyState
            icon={FiHeart}
            title="Your wishlist is empty"
            message="Tap the heart icon on any product to save it here for later."
            actionLabel="Browse Products"
            actionTo="/products"
          />
        ) : (
          <Row className="g-4">
            <AnimatePresence>
              {wishlist.map((product) => {
                const imgUrl =
                  product.images?.[0]?.url ||
                  'https://placehold.co/600x450/f1f5f9/475569?text=TechStore';
                const inStock = product.stock > 0;

                return (
                  <Col key={product._id} xs={12} sm={6} md={4} lg={3}>
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.22 }}
                      className="h-100"
                    >
                      <Card className="ts-product-card">
                        <div className="ts-product-img-wrap">
                          <Link to={`/products/${product._id}`} className="w-100 h-100 d-block">
                            <img src={imgUrl} alt={product.name} loading="lazy" />
                          </Link>
                        </div>
                        <Card.Body className="d-flex flex-column p-3">
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <span className="text-muted small text-uppercase">{product.brand}</span>
                            <Badge bg={inStock ? 'success' : 'secondary'} pill className="fw-normal">
                              {inStock ? 'In Stock' : 'Out of Stock'}
                            </Badge>
                          </div>

                          <Card.Title className="h6 mb-2 flex-grow-1">
                            <Link
                              to={`/products/${product._id}`}
                              className="text-dark text-decoration-none"
                            >
                              {product.name}
                            </Link>
                          </Card.Title>

                          <div className="mb-2">
                            <Rating value={product.rating} numReviews={product.numReviews} />
                          </div>

                          <div className="mb-3">
                            <PriceDisplay
                              price={product.price}
                              discountPrice={product.discountPrice}
                              size="sm"
                            />
                          </div>

                          <div className="d-flex gap-2 mt-auto">
                            <Button
                              variant="primary"
                              size="sm"
                              className="flex-grow-1 d-inline-flex align-items-center justify-content-center gap-1"
                              disabled={!inStock}
                              onClick={() => moveWishlistToCart(product)}
                            >
                              <FiShoppingCart size={14} />
                              <span>Move to Cart</span>
                            </Button>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => toggleWishlist(product._id)}
                              aria-label="Remove from wishlist"
                            >
                              <FiTrash2 size={14} />
                            </Button>
                          </div>
                        </Card.Body>
                      </Card>
                    </motion.div>
                  </Col>
                );
              })}
            </AnimatePresence>
          </Row>
        )}
      </Container>
    </PageTransition>
  );
}

export default WishlistPage;
