import { useEffect, useState } from 'react';
import { Container, Card, Table, Badge, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FiShoppingBag } from 'react-icons/fi';
import api from '../services/api';
import Breadcrumbs from '../components/Breadcrumbs';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import PageTransition from '../components/PageTransition';
import { formatCurrency } from '../components/PriceDisplay';

const STATUS_VARIANTS = {
  Pending: 'warning',
  Confirmed: 'info',
  Processing: 'primary',
  Shipped: 'primary',
  'Out for Delivery': 'info',
  Delivered: 'success',
  Cancelled: 'danger',
};

function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/my-orders')
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PageTransition>
      <Container className="py-4">
        <Breadcrumbs items={[{ label: 'My Orders' }]} />
        <div className="mb-4">
          <h1 className="h3 fw-bold mb-1">My Orders</h1>
          <p className="text-muted small mb-0">
            Track your Cash on Delivery shipments and download invoices
          </p>
        </div>

      {loading ? (
        <LoadingSpinner message="Loading your orders..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={FiShoppingBag}
          title="No orders yet"
          message="Once you place an order, you can track its delivery status right here."
          actionLabel="Start Shopping"
          actionTo="/products"
        />
      ) : (
        <Card className="overflow-hidden">
          <Table responsive hover className="mb-0 align-middle">
            <thead className="bg-light small text-muted">
              <tr>
                <th className="ps-4">Order #</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total (PKR)</th>
                <th>Payment</th>
                <th>Status</th>
                <th className="text-end pe-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td className="ps-4 fw-semibold">{order.orderNumber}</td>
                  <td className="small text-muted">
                    {new Date(order.createdAt).toLocaleDateString('en-PK', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </td>
                  <td className="small">
                    {order.items.reduce((acc, i) => acc + i.quantity, 0)} item(s)
                  </td>
                  <td className="fw-semibold">{formatCurrency(order.totalAmount)}</td>
                  <td className="small">
                    <div>{order.paymentMethod}</div>
                    <Badge bg={order.paymentStatus === 'Paid' ? 'success' : 'secondary'}>
                      {order.paymentStatus}
                    </Badge>
                  </td>
                  <td>
                    <Badge bg={STATUS_VARIANTS[order.orderStatus] || 'secondary'}>
                      {order.orderStatus}
                    </Badge>
                  </td>
                  <td className="text-end pe-4">
                    <Button
                      as={Link}
                      to={`/my-orders/${order._id}`}
                      variant="outline-primary"
                      size="sm"
                    >
                      View Details
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}
      </Container>
    </PageTransition>
  );
}

export default MyOrdersPage;
