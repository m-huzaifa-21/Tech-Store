import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Badge, InputGroup, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiTruck, FiTag, FiCheckCircle, FiMapPin } from 'react-icons/fi';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import Breadcrumbs from '../components/Breadcrumbs';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import PageTransition from '../components/PageTransition';
import { formatCurrency } from '../components/PriceDisplay';
import { PAKISTAN_CITIES } from '../utils/pakistanLocations';

function CheckoutPage() {
  const { user } = useAuth();
  const { cart, cartItems, refreshCart } = useCart();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: 'Lahore',
    area: '',
    postalCode: '',
    deliveryInstructions: '',
  });

  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    if (user) {
      const defaultAddr =
        user.addresses?.find((a) => a.isDefault) || user.addresses?.[0];
      setShipping((prev) => ({
        ...prev,
        fullName: defaultAddr?.fullName || user.name || prev.fullName,
        email: user.email || prev.email,
        phone: defaultAddr?.phone || user.phone || prev.phone,
        address: defaultAddr?.address || prev.address,
        city: defaultAddr?.city || prev.city || 'Lahore',
        area: defaultAddr?.area || prev.area,
        postalCode: defaultAddr?.postalCode || prev.postalCode,
      }));
    }
  }, [user]);

  const handleSelectSavedAddress = (addr) => {
    setSelectedAddressId(addr._id);
    setShipping((prev) => ({
      ...prev,
      fullName: addr.fullName,
      phone: addr.phone,
      address: addr.address,
      city: addr.city,
      area: addr.area || '',
      postalCode: addr.postalCode,
    }));
  };

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setValidatingCoupon(true);
    try {
      const { data } = await api.post('/orders/validate-coupon', {
        code: couponInput.trim(),
      });
      setAppliedCoupon(data.coupon);
      setCouponDiscount(data.discount);
      toast.success(data.message);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponDiscount(0);
      toast.error(err.response?.data?.message || 'Invalid coupon code');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponDiscount(0);
    setCouponInput('');
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setShowConfirmModal(true);
  };

  const handlePlaceOrder = async () => {
    setPlacingOrder(true);
    try {
      const { data } = await api.post('/orders', {
        shippingAddress: shipping,
        couponCode: appliedCoupon?.code || undefined,
      });
      toast.success(`Order ${data.order.orderNumber} placed successfully!`);
      setShowConfirmModal(false);
      await refreshCart();
      navigate(`/my-orders/${data.order._id}`, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
      setShowConfirmModal(false);
    } finally {
      setPlacingOrder(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <Container className="py-5">
        <EmptyState
          title="Your cart is empty"
          message="Add electronics to your cart before proceeding to checkout."
          actionLabel="Shop Products"
          actionTo="/products"
        />
      </Container>
    );
  }

  const finalTotal = Math.max(0, cart.subtotal - couponDiscount + cart.shippingCost);

  return (
    <PageTransition>
      <Container className="py-4">
        <Breadcrumbs
          items={[
            { label: 'Cart', to: '/cart' },
            { label: 'Checkout' },
          ]}
        />

        {/* Checkout Progress Header */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
          <div>
            <h1 className="h3 fw-bold mb-1">Cash on Delivery Checkout</h1>
            <p className="text-muted small mb-0">
              Enter your Pakistani delivery address and confirm your order
            </p>
          </div>
          <div className="d-flex align-items-center gap-2 small">
            <Badge bg="success" pill className="px-3 py-2">1. Cart</Badge>
            <span className="text-muted">&rarr;</span>
            <Badge bg="primary" pill className="px-3 py-2">2. Delivery &amp; COD</Badge>
            <span className="text-muted">&rarr;</span>
            <Badge bg="light" text="dark" pill className="border px-3 py-2">3. Confirmed</Badge>
          </div>
        </div>

        <Form onSubmit={handleFormSubmit}>
          <Row className="g-4">
            {/* Left: Shipping & Payment */}
            <Col lg={7}>
              {user?.addresses?.length > 0 && (
                <Card className="p-3 p-md-4 mb-4">
                  <div className="small fw-bold mb-3 d-flex align-items-center gap-2 text-dark">
                    <FiMapPin size={15} className="text-primary" /> Saved Delivery Addresses
                  </div>
                  <Row className="g-2">
                    {user.addresses.map((addr) => (
                      <Col sm={6} key={addr._id}>
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => handleSelectSavedAddress(addr)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSelectSavedAddress(addr)}
                          className={`ts-address-option h-100 ${
                            selectedAddressId === addr._id ? 'is-selected' : ''
                          }`}
                        >
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <span className="fw-bold small text-dark">{addr.label}</span>
                            {addr.isDefault && <Badge bg="primary" pill>Default</Badge>}
                          </div>
                          <div className="small text-muted">
                            {addr.address}
                            {addr.area ? `, ${addr.area}` : ''}, {addr.city}
                          </div>
                        </div>
                      </Col>
                    ))}
                  </Row>
                </Card>
              )}

            <Card className="p-4 mb-4">
              <h5 className="fw-bold mb-3">Delivery Information</h5>
              <Row className="g-3">
                <Col md={6}>
                  <Form.Label className="small fw-semibold">Full Name *</Form.Label>
                  <Form.Control
                    required
                    placeholder="e.g. Muhammad Ali"
                    value={shipping.fullName}
                    onChange={(e) => setShipping((p) => ({ ...p, fullName: e.target.value }))}
                  />
                </Col>
                <Col md={6}>
                  <Form.Label className="small fw-semibold">Email Address *</Form.Label>
                  <Form.Control
                    type="email"
                    required
                    placeholder="ali@example.com"
                    value={shipping.email}
                    onChange={(e) => setShipping((p) => ({ ...p, email: e.target.value }))}
                  />
                </Col>
                <Col md={6}>
                  <Form.Label className="small fw-semibold">Mobile Number (Pakistan) *</Form.Label>
                  <Form.Control
                    required
                    placeholder="+92 300 1234567"
                    value={shipping.phone}
                    onChange={(e) => setShipping((p) => ({ ...p, phone: e.target.value }))}
                  />
                </Col>
                <Col md={6}>
                  <Form.Label className="small fw-semibold">City *</Form.Label>
                  <Form.Select
                    required
                    value={shipping.city}
                    onChange={(e) => setShipping((p) => ({ ...p, city: e.target.value }))}
                  >
                    {PAKISTAN_CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </Form.Select>
                </Col>
                <Col md={6}>
                  <Form.Label className="small fw-semibold">Area / Sector / Phase</Form.Label>
                  <Form.Control
                    placeholder="e.g. DHA Phase 6 / Gulberg III / F-7"
                    value={shipping.area}
                    onChange={(e) => setShipping((p) => ({ ...p, area: e.target.value }))}
                  />
                </Col>
                <Col md={6}>
                  <Form.Label className="small fw-semibold">Postal Code *</Form.Label>
                  <Form.Control
                    required
                    placeholder="e.g. 54660"
                    value={shipping.postalCode}
                    onChange={(e) => setShipping((p) => ({ ...p, postalCode: e.target.value }))}
                  />
                </Col>
                <Col xs={12}>
                  <Form.Label className="small fw-semibold">Street Address *</Form.Label>
                  <Form.Control
                    required
                    placeholder="House / Flat #, Street #, Block / Landmark"
                    value={shipping.address}
                    onChange={(e) => setShipping((p) => ({ ...p, address: e.target.value }))}
                  />
                </Col>
                <Col xs={12}>
                  <Form.Label className="small fw-semibold">Delivery Instructions (Optional)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    placeholder="Call before arrival, preferred delivery time, etc."
                    value={shipping.deliveryInstructions}
                    onChange={(e) =>
                      setShipping((p) => ({ ...p, deliveryInstructions: e.target.value }))
                    }
                  />
                </Col>
              </Row>
            </Card>

            <Card className="p-4">
              <h5 className="fw-bold mb-3">Payment Method</h5>
              <Alert variant="primary" className="mb-0 d-flex align-items-start gap-3">
                <FiTruck size={24} className="mt-1 flex-shrink-0" />
                <div>
                  <div className="fw-bold">Cash on Delivery (COD)</div>
                  <div className="small">
                    Pay in cash in PKR directly to the courier rider when your TechStore
                    parcel is delivered to your doorstep.
                  </div>
                </div>
              </Alert>
            </Card>
          </Col>

          {/* Right: Order Summary & Coupon */}
          <Col lg={5}>
            <Card className="p-4 sticky-lg-top ts-sticky-sidebar">
              <h5 className="fw-bold mb-3">Order Summary</h5>

              <div className="d-flex flex-column gap-2 mb-3" style={{ maxHeight: 260, overflowY: 'auto' }}>
                {cartItems.map((item) => (
                  <div
                    key={item.product._id}
                    className="d-flex justify-content-between align-items-center small border-bottom pb-2"
                  >
                    <div className="pe-2">
                      <div className="fw-medium text-dark">{item.product.name}</div>
                      <div className="text-muted">Qty: {item.quantity}</div>
                    </div>
                    <div className="fw-semibold text-nowrap">
                      {formatCurrency(item.lineTotal)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon Box */}
              <div className="mb-3">
                <Form.Label className="small fw-semibold d-flex align-items-center gap-1">
                  <FiTag size={14} /> Promo / Discount Code
                </Form.Label>
                {appliedCoupon ? (
                  <div className="d-flex justify-content-between align-items-center bg-success bg-opacity-10 border border-success rounded-2 px-3 py-2 small">
                    <span className="text-success fw-semibold">
                      <FiCheckCircle className="me-1" />
                      {appliedCoupon.code} (-{formatCurrency(couponDiscount)})
                    </span>
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="p-0 text-danger"
                      onClick={handleRemoveCoupon}
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <InputGroup size="sm">
                    <Form.Control
                      placeholder="Try TECH10 or WELCOME2000"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                    />
                    <Button
                      type="button"
                      variant="outline-navy"
                      disabled={validatingCoupon}
                      onClick={handleApplyCoupon}
                    >
                      {validatingCoupon ? 'Checking...' : 'Apply'}
                    </Button>
                  </InputGroup>
                )}
              </div>

              <div className="d-flex justify-content-between mb-2 small">
                <span className="text-muted">Subtotal</span>
                <span>{formatCurrency(cart.subtotal)}</span>
              </div>

              {couponDiscount > 0 && (
                <div className="d-flex justify-content-between mb-2 small text-success">
                  <span>Coupon Discount ({appliedCoupon?.code})</span>
                  <span>-{formatCurrency(couponDiscount)}</span>
                </div>
              )}

              <div className="d-flex justify-content-between mb-3 small">
                <span className="text-muted">Nationwide Delivery</span>
                <span>
                  {cart.shippingCost === 0 ? (
                    <Badge bg="success">FREE</Badge>
                  ) : (
                    formatCurrency(cart.shippingCost)
                  )}
                </span>
              </div>

              <hr />

              <div className="d-flex justify-content-between align-items-center mb-4">
                <span className="fw-bold">Total Payable (COD)</span>
                <span className="fs-4 fw-bold text-primary">
                  {formatCurrency(finalTotal)}
                </span>
              </div>

              <Button type="submit" variant="primary" size="lg" className="w-100">
                Review &amp; Place Order
              </Button>
            </Card>
          </Col>
        </Row>
      </Form>

      <ConfirmModal
        show={showConfirmModal}
        title="Confirm Your Cash on Delivery Order"
        message={`You are about to place a COD order for ${formatCurrency(finalTotal)} to be delivered to ${shipping.address}, ${shipping.area ? `${shipping.area}, ` : ''}${shipping.city}. Please confirm to finalize your order.`}
        confirmText="Place Order"
        variant="primary"
        loading={placingOrder}
        onConfirm={handlePlaceOrder}
        onCancel={() => setShowConfirmModal(false)}
      />
      </Container>
    </PageTransition>
  );
}

export default CheckoutPage;
