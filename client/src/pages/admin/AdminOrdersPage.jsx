import { useEffect, useState, useCallback } from 'react';
import { Card, Table, Form, Row, Col, Badge, Button, Modal } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { FiEye, FiPrinter } from 'react-icons/fi';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import Pagination from '../../components/Pagination';
import { formatCurrency } from '../../components/PriceDisplay';
import { printOrderInvoice } from '../../utils/printInvoice';

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ pages: 1, total: 0 });

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [newPaymentStatus, setNewPaymentStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;
      if (dateFrom) params.dateFrom = dateFrom;
      const { data } = await api.get('/admin/orders', { params });
      setOrders(data.orders || []);
      setMeta({ pages: data.pages, total: data.total });
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [page, search, status, dateFrom]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const openOrderModal = (order) => {
    setSelectedOrder(order);
    setNewStatus(order.orderStatus);
    setNewPaymentStatus(order.paymentStatus);
    setStatusNote('');
  };

  const handleUpdateOrder = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setUpdating(true);
    try {
      const { data } = await api.put(`/admin/orders/${selectedOrder._id}/status`, {
        orderStatus: newStatus,
        paymentStatus: newPaymentStatus,
        note: statusNote,
      });
      toast.success(data.message);
      setSelectedOrder(null);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update order');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="h4 fw-bold mb-1">Order Management</h2>
        <p className="text-muted small mb-0">{meta.total} total orders</p>
      </div>

      <Card className="p-3 mb-4">
        <Row className="g-2">
          <Col md={5}>
            <Form.Control
              size="sm"
              placeholder="Search by order #, customer name, or phone..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </Col>
          <Col md={4}>
            <Form.Select
              size="sm"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Form.Select>
          </Col>
          <Col md={3}>
            <Form.Control
              size="sm"
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
            />
          </Col>
        </Row>
      </Card>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <Card className="overflow-hidden">
          <Table responsive hover className="mb-0 align-middle small">
            <thead className="bg-light text-muted">
              <tr>
                <th className="ps-3">Order #</th>
                <th>Customer</th>
                <th>City</th>
                <th>Date</th>
                <th>Total (PKR)</th>
                <th>COD Payment</th>
                <th>Order Status</th>
                <th className="text-end pe-3">Manage</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td className="ps-3 fw-semibold">{order.orderNumber}</td>
                  <td>
                    <div>{order.shippingAddress?.fullName}</div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                      {order.shippingAddress?.phone}
                    </div>
                  </td>
                  <td>{order.shippingAddress?.city}</td>
                  <td className="text-muted">
                    {new Date(order.createdAt).toLocaleDateString('en-PK')}
                  </td>
                  <td className="fw-semibold">{formatCurrency(order.totalAmount)}</td>
                  <td>
                    <Badge bg={order.paymentStatus === 'Paid' ? 'success' : 'secondary'}>
                      {order.paymentMethod} &bull; {order.paymentStatus}
                    </Badge>
                  </td>
                  <td>
                    <Badge bg={order.orderStatus === 'Cancelled' ? 'danger' : order.orderStatus === 'Delivered' ? 'success' : 'primary'}>
                      {order.orderStatus}
                    </Badge>
                  </td>
                  <td className="text-end pe-3">
                    <Button variant="outline-primary" size="sm" onClick={() => openOrderModal(order)}>
                      <FiEye size={14} className="me-1" /> Details
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}

      <Pagination page={page} pages={meta.pages} onPageChange={setPage} />

      <Modal show={Boolean(selectedOrder)} onHide={() => setSelectedOrder(null)} size="lg" centered>
        {selectedOrder && (
          <Form onSubmit={handleUpdateOrder}>
            <Modal.Header closeButton>
              <Modal.Title className="h5 fw-bold">
                Order {selectedOrder.orderNumber}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row className="g-3 mb-3 small">
                <Col md={6}>
                  <div className="fw-bold mb-1">Customer &amp; Delivery</div>
                  <div>{selectedOrder.shippingAddress.fullName}</div>
                  <div>{selectedOrder.shippingAddress.phone} &bull; {selectedOrder.shippingAddress.email}</div>
                  <div className="text-muted">
                    {selectedOrder.shippingAddress.address},{' '}
                    {selectedOrder.shippingAddress.area ? `${selectedOrder.shippingAddress.area}, ` : ''}
                    {selectedOrder.shippingAddress.city} ({selectedOrder.shippingAddress.postalCode})
                  </div>
                </Col>
                <Col md={6}>
                  <div className="fw-bold mb-1">Totals</div>
                  <div>Subtotal: {formatCurrency(selectedOrder.subtotal)}</div>
                  {selectedOrder.discount > 0 && (
                    <div className="text-success">
                      Discount: -{formatCurrency(selectedOrder.discount)}
                    </div>
                  )}
                  <div>Shipping: {formatCurrency(selectedOrder.shippingCost)}</div>
                  <div className="fw-bold text-primary">
                    Total: {formatCurrency(selectedOrder.totalAmount)}
                  </div>
                </Col>
              </Row>

              <Table size="sm" bordered className="small mb-3">
                <thead className="bg-light">
                  <tr>
                    <th>Item</th>
                    <th>SKU</th>
                    <th>Qty</th>
                    <th className="text-end">Line Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.items.map((item, idx) => (
                    <tr key={idx}>
                      <td>{item.name}</td>
                      <td><code>{item.SKU}</code></td>
                      <td>{item.quantity}</td>
                      <td className="text-end">{formatCurrency(item.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              <Row className="g-3">
                <Col md={6}>
                  <Form.Label className="small fw-semibold">Order Status</Form.Label>
                  <Form.Select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Form.Select>
                </Col>
                <Col md={6}>
                  <Form.Label className="small fw-semibold">COD Payment Status</Form.Label>
                  <Form.Select
                    value={newPaymentStatus}
                    onChange={(e) => setNewPaymentStatus(e.target.value)}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid (COD Collected)</option>
                    <option value="Refunded">Refunded</option>
                  </Form.Select>
                </Col>
                <Col xs={12}>
                  <Form.Label className="small fw-semibold">Status Note (optional)</Form.Label>
                  <Form.Control
                    placeholder="e.g. Dispatched via TCS Express, Tracking #..."
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                  />
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button
                type="button"
                variant="outline-navy"
                className="me-auto d-inline-flex align-items-center gap-1"
                onClick={() => printOrderInvoice(selectedOrder)}
              >
                <FiPrinter size={14} /> Print COD Invoice
              </Button>
              <Button variant="outline-secondary" onClick={() => setSelectedOrder(null)}>
                Close
              </Button>
              <Button type="submit" variant="primary" disabled={updating}>
                {updating ? 'Updating...' : 'Save Order Update'}
              </Button>
            </Modal.Footer>
          </Form>
        )}
      </Modal>
    </div>
  );
}

export default AdminOrdersPage;
