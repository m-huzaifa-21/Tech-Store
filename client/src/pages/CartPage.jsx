import { useState } from 'react';
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiTrash2, FiMinus, FiPlus, FiArrowRight } from 'react-icons/fi';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import Breadcrumbs from '../components/Breadcrumbs';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';
import { formatCurrency } from '../components/PriceDisplay';

function CartPage() {
  const { cart, cartItems, cartLoading, updateQuantity, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showClearModal, setShowClearModal] = useState(false);

  if (cartLoading) {
    return <LoadingSpinner message="Loading your cart..." fullHeight />;
  }

  return (
    <Container className="py-4">
      <Breadcrumbs items={[{ label: 'Shopping Cart' }]} />

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 fw-bold mb-0">
          Shopping Cart {cart.itemCount > 0 && <span className="text-muted fs-5">({cart.itemCount})</span>}
        </h1>
        {cartItems.length > 0 && (
          <Button
            variant="outline-danger"
            size="sm"
            onClick={() => setShowClearModal(true)}
          >
            Clear Cart
          </Button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <EmptyState
          icon={FiShoppingCart}
          title="Your cart is empty"
          message="Looks like you haven't added any electronics to your cart yet."
          actionLabel="Explore Products"
          actionTo="/products"
        />
      ) : (
        <Row className="g-4">
          {/* Cart Items List */}
          <Col lg={8}>
            <div className="d-flex flex-column gap-3">
              {cartItems.map((item) => {
                const p = item.product;
                const imgUrl =
                  p.images?.[0]?.url ||
                  'https://placehold.co/200x150/f1f5f9/475569?text=TechStore';
                const variants = Object.entries(item.selectedVariants || {});

                return (
                  <Card key={p._id} className="p-3">
                    <Row className="align-items-center g-3">
                      <Col xs={4} sm={3}>
                        <Link to={`/products/${p._id}`}>
                          <img
                            src={imgUrl}
                            alt={p.name}
                            className="img-fluid rounded-2 bg-light"
                            style={{ aspectRatio: '4/3', objectFit: 'cover', width: '100%' }}
                          />
                        </Link>
                      </Col>

                      <Col xs={8} sm={5}>
                        <div className="text-muted small text-uppercase">{p.brand}</div>
                        <Link
                          to={`/products/${p._id}`}
                          className="fw-semibold text-dark text-decoration-none d-block mb-1"
                        >
                          {p.name}
                        </Link>
                        {variants.length > 0 && (
                          <div className="d-flex flex-wrap gap-1 mb-1">
                            {variants.map(([k, v]) => (
                              <Badge key={k} bg="light" text="dark" className="border fw-normal">
                                {k}: {v}
                              </Badge>
                            ))}
                          </div>
                        )}
                        <div className="small text-muted">
                          Unit price: <strong className="text-dark">{formatCurrency(p.unitPrice)}</strong>
                        </div>
                      </Col>

                      <Col xs={12} sm={4}>
                        <div className="d-flex align-items-center justify-content-between justify-content-sm-end gap-3">
                          <div className="d-inline-flex align-items-center border rounded-2">
                            <Button
                              variant="link"
                              size="sm"
                              className="text-dark px-2"
                              onClick={() => updateQuantity(p._id, item.quantity - 1)}
                              aria-label="Decrease quantity"
                            >
                              <FiMinus size={14} />
                            </Button>
                            <span className="px-2 fw-semibold small">{item.quantity}</span>
                            <Button
                              variant="link"
                              size="sm"
                              className="text-dark px-2"
                              disabled={item.quantity >= p.stock}
                              onClick={() => updateQuantity(p._id, item.quantity + 1)}
                              aria-label="Increase quantity"
                            >
                              <FiPlus size={14} />
                            </Button>
                          </div>

                          <div className="text-end">
                            <div className="fw-bold">{formatCurrency(item.lineTotal)}</div>
                            <Button
                              variant="link"
                              size="sm"
                              className="p-0 text-danger small text-decoration-none"
                              onClick={() => removeFromCart(p._id)}
                            >
                              <FiTrash2 size={14} className="me-1" />
                              Remove
                            </Button>
                          </div>
                        </div>
                      </Col>
                    </Row>
                  </Card>
                );
              })}
            </div>
          </Col>

          {/* Summary Card */}
          <Col lg={4}>
            <Card className="p-4 sticky-top" style={{ top: '96px' }}>
              <h5 className="fw-bold mb-3">Order Summary</h5>

              {cart.subtotal > 0 && cart.subtotal < 50000 && (
                <div className="alert alert-info py-2 px-3 small mb-3">
                  Add <strong>{formatCurrency(50000 - cart.subtotal)}</strong> more for{' '}
                  <strong>Free Nationwide Shipping</strong>!
                </div>
              )}

              <div className="d-flex justify-content-between mb-2 small">
                <span className="text-muted">Subtotal ({cart.itemCount} items)</span>
                <span className="fw-medium">{formatCurrency(cart.subtotal)}</span>
              </div>

              {cart.productSavings > 0 && (
                <div className="d-flex justify-content-between mb-2 small text-success">
                  <span>Product Discounts</span>
                  <span>-{formatCurrency(cart.productSavings)}</span>
                </div>
              )}

              <div className="d-flex justify-content-between mb-3 small">
                <span className="text-muted">Shipping</span>
                <span className="fw-medium">
                  {cart.shippingCost === 0 ? (
                    <Badge bg="success">FREE</Badge>
                  ) : (
                    formatCurrency(cart.shippingCost)
                  )}
                </span>
              </div>

              <hr />

              <div className="d-flex justify-content-between align-items-center mb-4">
                <span className="fw-bold">Estimated Total</span>
                <span className="fs-4 fw-bold text-primary">
                  {formatCurrency(cart.totalAmount)}
                </span>
              </div>

              <Button
                variant="primary"
                size="lg"
                className="w-100 d-inline-flex align-items-center justify-content-center gap-2"
                onClick={() => {
                  if (!user) {
                    navigate('/login', { state: { from: { pathname: '/checkout' } } });
                  } else {
                    navigate('/checkout');
                  }
                }}
              >
                <span>Proceed to Checkout</span>
                <FiArrowRight size={18} />
              </Button>

              <p className="text-muted small text-center mt-3 mb-0">
                Payment Method: <strong>Cash on Delivery (COD)</strong>
              </p>
            </Card>
          </Col>
        </Row>
      )}

      <ConfirmModal
        show={showClearModal}
        title="Clear Shopping Cart"
        message="Are you sure you want to remove all items from your cart?"
        confirmText="Clear Cart"
        onConfirm={async () => {
          await clearCart();
          setShowClearModal(false);
        }}
        onCancel={() => setShowClearModal(false)}
      />
    </Container>
  );
}

export default CartPage;
