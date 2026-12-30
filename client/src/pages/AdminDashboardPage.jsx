import { useEffect, useState, useCallback } from 'react';
import { Card, Row, Col, Table, Badge, Button, ButtonGroup, ProgressBar } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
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
  FiTrendingUp,
  FiRefreshCw,
  FiMapPin,
  FiMail,
} from 'react-icons/fi';
import api from '../services/api';
import { formatCurrency } from '../components/PriceDisplay';

const PIE_COLORS = ['#2563eb', '#0ea5e9', '#16a34a', '#d97706', '#6366f1', '#dc2626', '#64748b'];

const RANGE_OPTIONS = [
  { key: '30d', label: '30 Days' },
  { key: '90d', label: '90 Days' },
  { key: '6m', label: '6 Months' },
  { key: 'all', label: 'All Time' },
];

function DarkTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-3 px-3 py-2 shadow-lg small"
      style={{ backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155' }}
    >
      {label && <div className="fw-semibold mb-1 text-info">{label}</div>}
      {payload.map((entry) => (
        <div key={entry.dataKey} className="d-flex justify-content-between gap-3">
          <span style={{ color: '#cbd5e1' }}>{entry.name}:</span>
          <span className="fw-bold">
            {entry.dataKey === 'revenue' ? formatCurrency(entry.value) : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function AdminDashboardPage() {
  const [range, setRange] = useState('6m');
  const [data, setData] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAnalytics = useCallback(async (selectedRange, isInitial = false) => {
    if (isInitial) setInitialLoading(true);
    else setRefreshing(true);
    try {
      const res = await api.get('/admin/dashboard', { params: { range: selectedRange } });
      setData(res.data);
    } catch {
      // retain previous data smoothly on transient failure
    } finally {
      setInitialLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics(range, !data);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range]);

  if (initialLoading) {
    return (
      <div>
        <div className="ts-skeleton mb-4" style={{ height: 36, width: 260 }} />
        <Row className="g-3 mb-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <Col key={n} sm={6} lg={4} xl={2}>
              <div className="ts-skeleton" style={{ height: 108 }} />
            </Col>
          ))}
        </Row>
        <Row className="g-4">
          <Col lg={8}><div className="ts-skeleton" style={{ height: 320 }} /></Col>
          <Col lg={4}><div className="ts-skeleton" style={{ height: 320 }} /></Col>
        </Row>
      </div>
    );
  }

  const stats = data?.stats || {};
  const kpiCards = [
    {
      label: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue || 0),
      sub: `COD Collected: ${stats.codCollectionRate || 0}%`,
      icon: FiDollarSign,
      color: '#16a34a',
      bg: '#dcfce7',
    },
    {
      label: 'Avg Order Value',
      value: formatCurrency(stats.avgOrderValue || 0),
      sub: `${stats.totalOrders || 0} orders in period`,
      icon: FiTrendingUp,
      color: '#2563eb',
      bg: '#eff6ff',
    },
    {
      label: 'Fulfillment Rate',
      value: `${stats.fulfillmentRate || 0}%`,
      sub: `${stats.pendingOrders || 0} pending dispatch`,
      icon: FiShoppingBag,
      color: '#0ea5e9',
      bg: '#e0f2fe',
    },
    {
      label: 'Customers',
      value: stats.totalCustomers || 0,
      sub: `${stats.totalSubscribers || 0} newsletter subs`,
      icon: FiUsers,
      color: '#7c3aed',
      bg: '#f3e8ff',
    },
    {
      label: 'Active Catalog',
      value: stats.totalProducts || 0,
      sub: `${stats.outOfStockProducts || 0} out of stock`,
      icon: FiBox,
      color: '#0f172a',
      bg: '#f1f5f9',
    },
    {
      label: 'Alerts & Inbox',
      value: (stats.lowStockProducts || 0) + (stats.unreadMessages || 0),
      sub: `${stats.lowStockProducts || 0} low stock · ${stats.unreadMessages || 0} new msgs`,
      icon: FiAlertTriangle,
      color: '#dc2626',
      bg: '#fee2e2',
    },
  ];

  const monthlySales = data?.monthlySales || [];
  const statusDist = data?.orderStatusDistribution || [];
  const categoryRevenue = data?.categoryRevenue || [];
  const topCities = data?.topCities || [];
  const maxCityRevenue = topCities[0]?.revenue || 1;
  const bestSellers = (data?.bestSellingProducts || []).map((p) => ({
    name: p.name.length > 22 ? `${p.name.slice(0, 22)}...` : p.name,
    sold: p.soldCount,
  }));
  const lowStockList = data?.lowStockList || [];
  const recentOrders = data?.recentOrders || [];

  return (
    <div className="ts-fade-up">
      {/* Header + Time Range Controls */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="h4 fw-bold mb-1">Store Analytics &amp; Overview</h2>
          <p className="text-muted small mb-0">
            Real-time MongoDB revenue, COD collection, category mix, and regional demand
          </p>
        </div>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <ButtonGroup size="sm">
            {RANGE_OPTIONS.map((opt) => (
              <Button
                key={opt.key}
                variant={range === opt.key ? 'primary' : 'outline-secondary'}
                onClick={() => setRange(opt.key)}
              >
                {opt.label}
              </Button>
            ))}
          </ButtonGroup>
          <Button
            variant="outline-navy"
            size="sm"
            disabled={refreshing}
            onClick={() => fetchAnalytics(range, false)}
            className="d-inline-flex align-items-center gap-1"
          >
            <FiRefreshCw size={14} className={refreshing ? 'spin' : ''} />
            <span>{refreshing ? 'Syncing...' : 'Refresh'}</span>
          </Button>
        </div>
      </div>

      <div className="ts-analytics-fade" style={{ opacity: refreshing ? 0.65 : 1 }}>
        {/* Executive KPI Cards */}
        <Row className="g-3 mb-4">
          {kpiCards.map(({ label, value, sub, icon: Icon, color, bg }) => (
            <Col key={label} sm={6} lg={4} xl={2}>
              <Card className="p-3 h-100 ts-kpi-card">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <span className="text-muted small fw-medium">{label}</span>
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: 34, height: 34, backgroundColor: bg, color }}
                  >
                    <Icon size={16} />
                  </div>
                </div>
                <div className="h5 fw-bold mb-1">{value}</div>
                <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                  {sub}
                </div>
              </Card>
            </Col>
          ))}
        </Row>

        {/* COD Payment Collection Progress Bar */}
        <Card className="p-3 p-md-4 mb-4">
          <Row className="align-items-center g-3">
            <Col md={4}>
              <div className="small text-muted fw-semibold">COD Collection Breakdown</div>
              <div className="d-flex align-items-baseline gap-2 mt-1">
                <span className="h5 fw-bold text-success mb-0">
                  {formatCurrency(stats.paidRevenue || 0)}
                </span>
                <span className="small text-muted">collected</span>
              </div>
            </Col>
            <Col md={5}>
              <div className="d-flex justify-content-between small mb-1">
                <span className="text-muted">Collection Rate</span>
                <span className="fw-semibold">{stats.codCollectionRate || 0}%</span>
              </div>
              <ProgressBar
                now={stats.codCollectionRate || 0}
                variant="success"
                style={{ height: 10, borderRadius: 999 }}
              />
            </Col>
            <Col md={3} className="text-md-end">
              <div className="small text-muted">Pending COD Receivable</div>
              <div className="fw-bold text-warning">
                {formatCurrency(stats.pendingCodRevenue || 0)}
              </div>
            </Col>
          </Row>
        </Card>

        {/* Charts Row 1: Revenue + Orders ComposedChart & Status Donut */}
        <Row className="g-4 mb-4">
          <Col lg={8}>
            <Card className="p-4 h-100">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="h6 fw-bold mb-0">Revenue (PKR) &amp; Order Volume Trend</h5>
                <Badge bg="light" text="dark" className="border fw-normal">
                  {RANGE_OPTIONS.find((r) => r.key === range)?.label}
                </Badge>
              </div>
              {monthlySales.length === 0 ? (
                <div className="text-muted small py-5 text-center">
                  No non-cancelled orders in this time range yet.
                </div>
              ) : (
                <div style={{ width: '100%', height: 290 }}>
                  <ResponsiveContainer>
                    <ComposedChart data={monthlySales}>
                      <defs>
                        <linearGradient id="tsRevGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.32} />
                          <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="label" fontSize={12} />
                      <YAxis yAxisId="left" fontSize={12} />
                      <YAxis yAxisId="right" orientation="right" allowDecimals={false} fontSize={12} />
                      <Tooltip content={<DarkTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Area
                        yAxisId="left"
                        type="monotone"
                        dataKey="revenue"
                        stroke="#2563eb"
                        fill="url(#tsRevGrad)"
                        strokeWidth={2.5}
                        name="Revenue (PKR)"
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="orders"
                        stroke="#0ea5e9"
                        strokeWidth={2.5}
                        dot={{ r: 4 }}
                        name="Orders"
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
          </Col>

          <Col lg={4}>
            <Card className="p-4 h-100">
              <h5 className="h6 fw-bold mb-3">Order Status Distribution</h5>
              {statusDist.length === 0 ? (
                <div className="text-muted small py-5 text-center">No orders in this range.</div>
              ) : (
                <div style={{ width: '100%', height: 290 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={statusDist}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="45%"
                        innerRadius={52}
                        outerRadius={84}
                        paddingAngle={3}
                      >
                        {statusDist.map((entry, idx) => (
                          <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<DarkTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
          </Col>
        </Row>

        {/* Charts Row 2: Category Revenue & Top Pakistani Cities */}
        <Row className="g-4 mb-4">
          <Col lg={7}>
            <Card className="p-4 h-100">
              <h5 className="h6 fw-bold mb-3">Revenue by Electronics Category (PKR)</h5>
              {categoryRevenue.length === 0 ? (
                <div className="text-muted small py-5 text-center">
                  Category sales breakdown will appear as orders are placed.
                </div>
              ) : (
                <div style={{ width: '100%', height: 260 }}>
                  <ResponsiveContainer>
                    <BarChart data={categoryRevenue} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis type="number" fontSize={12} />
                      <YAxis dataKey="category" type="category" width={130} fontSize={12} />
                      <Tooltip content={<DarkTooltip />} />
                      <Bar dataKey="revenue" fill="#2563eb" radius={[0, 6, 6, 0]} name="Revenue" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
          </Col>

          <Col lg={5}>
            <Card className="p-4 h-100">
              <h5 className="h6 fw-bold mb-3 d-flex align-items-center gap-2">
                <FiMapPin className="text-primary" /> Top Cities Across Pakistan
              </h5>
              {topCities.length === 0 ? (
                <div className="text-muted small py-5 text-center">No regional order data yet.</div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {topCities.map((c) => (
                    <div key={c.city}>
                      <div className="d-flex justify-content-between small mb-1">
                        <span className="fw-semibold text-dark">
                          {c.city}{' '}
                          <span className="text-muted fw-normal">({c.orders} orders)</span>
                        </span>
                        <span className="fw-bold text-primary">{formatCurrency(c.revenue)}</span>
                      </div>
                      <ProgressBar
                        now={Math.round((c.revenue / maxCityRevenue) * 100)}
                        variant="primary"
                        style={{ height: 7, borderRadius: 999 }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </Col>
        </Row>

        {/* Row 3: Best Sellers, Low-Stock Alerts & Recent Orders */}
        <Row className="g-4">
          <Col lg={5}>
            <Card className="p-4 h-100">
              <h5 className="h6 fw-bold mb-3">Best-Selling Products (Units Sold)</h5>
              <div style={{ width: '100%', height: 250 }}>
                <ResponsiveContainer>
                  <BarChart data={bestSellers} layout="vertical" margin={{ left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" fontSize={12} />
                    <YAxis dataKey="name" type="category" width={140} fontSize={11} />
                    <Tooltip content={<DarkTooltip />} />
                    <Bar dataKey="sold" fill="#0f172a" radius={[0, 6, 6, 0]} name="Units Sold" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </Col>

          <Col lg={7}>
            <Card className="p-4 mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="h6 fw-bold mb-0">Recent Orders</h5>
                <Link to="/admin/orders" className="small fw-semibold">
                  Manage All Orders
                </Link>
              </div>
              {recentOrders.length === 0 ? (
                <div className="text-muted small py-3 text-center">No recent orders.</div>
              ) : (
                <Table responsive hover size="sm" className="mb-0 align-middle small">
                  <thead className="bg-light text-muted">
                    <tr>
                      <th>Order #</th>
                      <th>Customer</th>
                      <th>City</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((o) => (
                      <tr key={o._id}>
                        <td className="fw-semibold">{o.orderNumber}</td>
                        <td>{o.shippingAddress?.fullName || o.user?.name}</td>
                        <td>{o.shippingAddress?.city || '—'}</td>
                        <td className="fw-semibold">{formatCurrency(o.totalAmount)}</td>
                        <td>
                          <Badge
                            bg={
                              o.orderStatus === 'Delivered'
                                ? 'success'
                                : o.orderStatus === 'Cancelled'
                                ? 'danger'
                                : 'primary'
                            }
                          >
                            {o.orderStatus}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card>

            <Card className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="h6 fw-bold mb-0 d-flex align-items-center gap-2">
                  <FiAlertTriangle className="text-danger" /> Actionable Low-Stock Alerts
                </h5>
                <div className="d-flex gap-3">
                  {stats.unreadMessages > 0 && (
                    <Link to="/admin/messages" className="small fw-semibold text-primary d-inline-flex align-items-center gap-1">
                      <FiMail size={13} /> {stats.unreadMessages} Unread Msg
                    </Link>
                  )}
                  <Link to="/admin/inventory" className="small fw-semibold">
                    Open Inventory
                  </Link>
                </div>
              </div>
              {lowStockList.length === 0 ? (
                <div className="text-success small">
                  All products are well-stocked (above 5 units).
                </div>
              ) : (
                <Table responsive size="sm" className="mb-0 align-middle small">
                  <thead className="bg-light text-muted">
                    <tr>
                      <th>SKU</th>
                      <th>Product</th>
                      <th className="text-end">Remaining</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStockList.map((p) => (
                      <tr key={p._id}>
                        <td><code>{p.SKU}</code></td>
                        <td className="fw-medium">{p.name}</td>
                        <td className="text-end">
                          <Badge bg={p.stock === 0 ? 'danger' : 'warning'} text={p.stock === 0 ? undefined : 'dark'}>
                            {p.stock} left
                          </Badge>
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
    </div>
  );
}

export default AdminDashboardPage;
