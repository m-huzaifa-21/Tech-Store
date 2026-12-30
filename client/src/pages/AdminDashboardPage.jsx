import { useEffect, useState } from 'react';
import { Card, Row, Col, Table, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  FiDollarSign,
  FiShoppingBag,
  FiUsers,
  FiBox,
  FiAlertTriangle,
  FiClock,
} from 'react-icons/fi';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency } from '../components/PriceDisplay';

const PIE_COLORS = ['#2563eb', '#0ea5e9', '#16a34a', '#d97706', '#6366f1', '#dc2626', '#64748b'];

function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading store analytics..." fullHeight />;

  const stats = data?.stats || {};
  const kpiCards = [
    { label: 'Total Revenue', value: formatCurrency(stats.totalRevenue || 0), icon: FiDollarSign, color: '#16a34a', bg: '#dcfce7' },
    { label: 'Total Orders', value: stats.totalOrders || 0, icon: FiShoppingBag, color: '#2563eb', bg: '#eff6ff' },
    { label: 'Total Customers', value: stats.totalCustomers || 0, icon: FiUsers, color: '#7c3aed', bg: '#f3e8ff' },
    { label: 'Total Products', value: stats.totalProducts || 0, icon: FiBox, color: '#0f172a', bg: '#f1f5f9' },
    { label: 'Pending Orders', value: stats.pendingOrders || 0, icon: FiClock, color: '#d97706', bg: '#fef3c7' },
    { label: 'Low-Stock Items', value: stats.lowStockProducts || 0, icon: FiAlertTriangle, color: '#dc2626', bg: '#fee2e2' },
  ];

  const monthlySales = data?.monthlySales || [];
  const statusDist = data?.orderStatusDistribution || [];
  const bestSellers = (data?.bestSellingProducts || []).map((p) => ({
    name: p.name.length > 22 ? `${p.name.slice(0, 22)}...` : p.name,
    sold: p.soldCount,
  }));
  const recentOrders = data?.recentOrders || [];

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="h4 fw-bold mb-1">Dashboard Overview</h2>
          <p className="text-muted small mb-0">Live MongoDB store analytics and performance</p>
        </div>
      </div>

      {/* KPI Cards */}
      <Row className="g-3 mb-4">
        {kpiCards.map(({ label, value, icon: Icon, color, bg }) => (
          <Col key={label} sm={6} lg={4} xl={2}>
            <Card className="p-3 h-100">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <div className="text-muted small">{label}</div>
                  <div className="h5 fw-bold mb-0 mt-1">{value}</div>
                </div>
                <div
                  className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{ width: 38, height: 38, backgroundColor: bg, color }}
                >
                  <Icon size={18} />
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Charts Row 1 */}
      <Row className="g-4 mb-4">
        <Col lg={8}>
          <Card className="p-4 h-100">
            <h5 className="h6 fw-bold mb-3">Monthly Revenue Trend (PKR)</h5>
            {monthlySales.length === 0 ? (
              <div className="text-muted small py-5 text-center">
                No order revenue recorded yet. Place an order to populate monthly revenue charts.
              </div>
            ) : (
              <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer>
                  <AreaChart data={monthlySales}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip formatter={(val) => formatCurrency(val)} />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#2563eb"
                      fill="#dbeafe"
                      strokeWidth={2}
                      name="Revenue"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </Col>

        <Col lg={4}>
          <Card className="p-4 h-100">
            <h5 className="h6 fw-bold mb-3">Order Status Distribution</h5>
            {statusDist.length === 0 ? (
              <div className="text-muted small py-5 text-center">No orders yet.</div>
            ) : (
              <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={statusDist}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="45%"
                      outerRadius={80}
                      label
                    >
                      {statusDist.map((entry, idx) => (
                        <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </Col>
      </Row>

      {/* Charts Row 2: Best Sellers & Recent Orders */}
      <Row className="g-4">
        <Col lg={6}>
          <Card className="p-4 h-100">
            <h5 className="h6 fw-bold mb-3">Best-Selling Products (Units Sold)</h5>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={bestSellers} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" fontSize={12} />
                  <YAxis dataKey="name" type="category" width={140} fontSize={11} />
                  <Tooltip />
                  <Bar dataKey="sold" fill="#0f172a" radius={[0, 4, 4, 0]} name="Units Sold" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>

        <Col lg={6}>
          <Card className="p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="h6 fw-bold mb-0">Recent Orders</h5>
              <Link to="/admin/orders" className="small fw-semibold">
                View All
              </Link>
            </div>
            {recentOrders.length === 0 ? (
              <div className="text-muted small py-5 text-center">No recent orders.</div>
            ) : (
              <Table responsive hover size="sm" className="mb-0 align-middle small">
                <thead className="bg-light text-muted">
                  <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((o) => (
                    <tr key={o._id}>
                      <td className="fw-semibold">{o.orderNumber}</td>
                      <td>{o.shippingAddress?.fullName || o.user?.name}</td>
                      <td>{formatCurrency(o.totalAmount)}</td>
                      <td>
                        <Badge bg="primary">{o.orderStatus}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default AdminDashboardPage;
