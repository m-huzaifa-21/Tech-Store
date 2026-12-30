import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Badge, Button, Table, Alert } from 'react-bootstrap';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiCheckCircle, FiXCircle, FiPrinter } from 'react-icons/fi';
import api from '../services/api';
import Breadcrumbs from '../components/Breadcrumbs';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import PageTransition from '../components/PageTransition';
import { formatCurrency } from '../components/PriceDisplay';
import { printOrderInvoice } from '../utils/printInvoice';

const TIMELINE_STEPS = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

function OrderDetailsPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then(({ data }) => setOrder(data.order))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      const { data } = await api.put(`/orders/${id}/cancel`, {
        reason: 'Cancelled by customer',
      });
      setOrder(data.order);
      toast.success(data.message);
      setShowCancelModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to cancel order');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading order details..." fullHeight />;

  if (!order) {
    return (
      <Container className="py-5">
        <EmptyState
          title="Order Not Found"
          message="We couldn't find this order in your account."
          actionLabel="Back to My Orders"
          actionTo="/my-orders"
        />
      </Container>
    );
  }

  const isCancelled = order.orderStatus === 'Cancelled';
  const currentStepIdx = TIMELINE_STEPS.indexOf(order.orderStatus);
  const canCancel = ['Pending', 'Confirmed'].includes(order.orderStatus);

  return (
    <PageTransition>
      <Container className="py-4">
      <Breadcrumbs
        items={[
          { label: 'My Orders', to: '/my-orders' },
          { label: order.orderNumber },
        ]}
      />

      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Order {order.orderNumber}</h1>
          <p className="text-muted small mb-0">
            Placed on{' '}
            {new Date(order.createdAt).toLocaleString('en-PK', {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
          </p>
        </div>
        <div className="d-flex align-items-center flex-wrap gap-2">
          <Badge bg={isCancelled ? 'danger' : 'primary'} className="px-3 py-2 fs-6">
            {order.orderStatus}
          </Badge>
          <Button
            variant="outline-navy"
            size="sm"
            className="d-inline-flex align-items-center gap-1"
            onClick={() => printOrderInvoice(order)}
          >
            <FiPrinter size={14} /> Print / Save Invoice
          </Button>
          {canCancel && (
            <Button
              variant="outline-danger"
              size="sm"
              onClick={() => setShowCancelModal(true)}
            >
              Cancel Order
            </Button>
          )}
        </div>
      </div>

      {/* Order Progress Timeline */}
      <Card className="p-4 mb-4">
        <h5 className="fw-bold mb-3">Order Progress</h5>
        {isCancelled ? (
          <Alert variant="danger" className="mb-0 d-flex align-items-center gap-2">
            <FiXCircle size={20} />
            <span>This order has been cancelled and inventory was restored.</span>
          </Alert>
        ) : (
          <Row className="g-2 text-center">
            {TIMELINE_STEPS.map((step, idx) => {
              const isCurrent = idx === currentStepIdx;
              const isDone = idx < currentStepIdx;
              return (
                <Col key={step} xs={6} sm={4} md={2}>
                  <div
                    className={`ts-stepper-item h-100 ${
                      isCurrent ? 'is-current' : isDone ? 'is-done' : 'text-muted'
                    }`}
                  >
                    <FiCheckCircle
                      size={20}
                      className={`mb-1 ${
                        isCurrent ? 'text-white' : isDone ? 'text-primary' : 'text-secondary opacity-50'
                      }`}
                    />
                    <div className="small fw-semibold">{step}</div>
                  </div>
                </Col>
              );
            })}
          </Row>
        )}
      </Card>

      <Row className="g-4">
        {/* Ordered Products */}
        <Col lg={8}>
          <Card className="overflow-hidden">
            <Card.Header className="bg-white py-3 fw-bold">
              Ordered Items ({order.items.length})
            </Card.Header>
            <Table responsive className="mb-0 align-middle">
              <thead className="bg-light small text-muted">
                <tr>
                  <th className="ps-3">Product</th>
                  <th>Unit Price</th>
                  <th>Qty</th>
                  <th className="text-end pe-3">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="ps-3">
                      <div className="d-flex align-items-center gap-3">
                        <img
                          src={
                            item.image ||
                            'https://placehold.co/80x60/f1f5f9/475569?text=Item'
                          }
                          alt={item.name}
                          className="rounded-2 bg-light"
                          style={{ width: 56, height: 42, objectFit: 'cover' }}
                        />
                        <div>
                          <Link
                            to={`/products/${item.product}`}
                            className="fw-semibold text-dark text-decoration-none d-block"
                          >
                            {item.name}
                          </Link>
                          <small className="text-muted">SKU: {item.SKU}</small>
                        </div>
                      </div>
                    </td>
                    <td className="small">{formatCurrency(item.unitPrice)}</td>
                    <td className="small">{item.quantity}</td>
                    <td className="text-end pe-3 fw-semibold">
                      {formatCurrency(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </Col>

        {/* Shipping & Payment Summary */}
        <Col lg={4}>
          <Card className="p-4 mb-4">
            <h6 className="fw-bold mb-3">Delivery Address</h6>
            <div className="small">
              <div className="fw-semibold text-dark">{order.shippingAddress.fullName}</div>
              <div className="text-muted">{order.shippingAddress.phone}</div>
              <div className="text-muted">{order.shippingAddress.email}</div>
              <div className="mt-2">
                {order.shippingAddress.address}
                {order.shippingAddress.area ? `, ${order.shippingAddress.area}` : ''}
                <br />
                {order.shippingAddress.city}, {order.shippingAddress.postalCode}
              </div>
              {order.shippingAddress.deliveryInstructions && (
                <div className="mt-2 text-muted fst-italic">
                  Note: {order.shippingAddress.deliveryInstructions}
                </div>
              )}
            </div>
          </Card>

          <Card className="p-4">
            <h6 className="fw-bold mb-3">Payment Summary</h6>
            <div className="d-flex justify-content-between small mb-2">
              <span className="text-muted">Payment Method</span>
              <span className="fw-semibold">Cash on Delivery ({order.paymentMethod})</span>
            </div>
            <div className="d-flex justify-content-between small mb-3">
              <span className="text-muted">Payment Status</span>
              <Badge bg={order.paymentStatus === 'Paid' ? 'success' : 'secondary'}>
                {order.paymentStatus}
              </Badge>
            </div>
            <hr />
            <div className="d-flex justify-content-between small mb-2">
              <span className="text-muted">Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="d-flex justify-content-between small mb-2 text-success">
                <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                <span>-{formatCurrency(order.discount)}</span>
              </div>
            )}
            <div className="d-flex justify-content-between small mb-3">
              <span className="text-muted">Shipping</span>
              <span>
                {order.shippingCost === 0 ? 'FREE' : formatCurrency(order.shippingCost)}
              </span>
            </div>
            <div className="d-flex justify-content-between fw-bold fs-5 border-top pt-2">
              <span>Total</span>
              <span className="text-primary">{formatCurrency(order.totalAmount)}</span>
            </div>
          </Card>
        </Col>
      </Row>

      <ConfirmModal
        show={showCancelModal}
        title="Cancel Order"
        message={`Are you sure you want to cancel order ${order.orderNumber}? This action cannot be undone.`}
        confirmText="Yes, Cancel Order"
        variant="danger"
        loading={cancelling}
        onConfirm={handleCancelOrder}
        onCancel={() => setShowCancelModal(false)}
      />
      </Container>
    </PageTransition>
  );
}

export default OrderDetailsPage;
