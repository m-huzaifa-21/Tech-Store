import { useEffect, useState, useCallback } from 'react';
import { Card, Row, Col, Table, Badge, Button, ProgressBar } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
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
  FiShoppingBag,
  FiUsers,
  FiBox,
  FiAlertTriangle,
  FiTrendingUp,
  FiRefreshCw,
  FiMapPin,
  FiMail,
  FiArrowUpRight,
  FiCheckCircle,
} from 'react-icons/fi';
import api from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { formatCurrency } from '../components/PriceDisplay';

const PIE_COLORS = ['#2563eb', '#0ea5e9', '#16a34a', '#d97706', '#6366f1', '#dc2626', '#64748b'];

const RANGE_OPTIONS = [
  { key: '30d', label: '30D' },
  { key: '90d', label: '90D' },
  { key: '6m', label: '6M' },
  { key: 'all', label: 'ALL' },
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
  const { isDark } = useTheme();
  const [range, setRange] = useState('6m');
  const [data, setData] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const gridStroke = isDark ? '#1f2937' : '#e2e8f0';
  const axisStroke = isDark ? '#94a3b8' : '#64748b';
  const topProdBarColor = isDark ? '#38bdf8' : '#0f172a';

  const fetchAnalytics = useCallback(async (selectedRange, isInitial = false) => {
    if (isInitial) setInitialLoading(true);
    else setRefreshing(true);
    try {
      const res = await api.get('/admin/dashboard', { params: { range: selectedRange } });
      setData(res.data);
    } catch {
      // retain previous data smoothly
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
        <div className="ts-skeleton mb-4" style={{ height: 42, width: 300 }} />
        <Row className="g-4 mb-4">
          <Col lg={8}><div className="ts-skeleton" style={{ height: 360 }} /></Col>
          <Col lg={4}><div className="ts-skeleton" style={{ height: 360 }} /></Col>
        </Row>
        <Row className="g-3">
          {[1, 2, 3, 4].map((n) => (
            <Col key={n} sm={6} lg={3}><div className="ts-skeleton" style={{ height: 110 }} /></Col>
          ))}
        </Row>
      </div>
    );
  }

  const stats = data?.stats || {};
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

  const secondaryMetrics = [
    {
      label: 'Avg Order Value',
      value: formatCurrency(stats.avgOrderValue || 0),
      pill: `${stats.totalOrders || 0} Orders`,
      icon: FiTrendingUp,
      color: isDark ? '#60a5fa' : '#2563eb',
      bg: isDark ? 'rgba(37, 99, 235, 0.18)' : '#eff6ff',
    },
    {
      label: 'Fulfillment Rate',
      value: `${stats.fulfillmentRate || 0}%`,
      pill: `${stats.pendingOrders || 0} Pending`,
      icon: FiShoppingBag,
      color: isDark ? '#38bdf8' : '#0ea5e9',
      bg: isDark ? 'rgba(14, 165, 233, 0.18)' : '#e0f2fe',
    },
    {
      label: 'Customer Base',
      value: stats.totalCustomers || 0,
      pill: `${stats.totalSubscribers || 0} Subscribers`,
      icon: FiUsers,
      color: isDark ? '#a78bfa' : '#7c3aed',
      bg: isDark ? 'rgba(124, 58, 237, 0.18)' : '#f3e8ff',
    },
    {
      label: 'Catalog & Alerts',
      value: `${stats.totalProducts || 0} SKUs`,
      pill: `${stats.lowStockProducts || 0} Low Stock`,
      icon: FiBox,
      color: isDark ? '#e2e8f0' : '#0f172a',
      bg: isDark ? 'rgba(148, 163, 184, 0.16)' : '#f1f5f9',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32 }}
    >
      {/* Capitalio-Style Top Greeting & Controls Bar */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="h4 fw-bold mb-1" style={{ letterSpacing: '-0.02em' }}>
            Executive Store Overview
          </h2>
          <p className="text-muted small mb-0">
            Revenue performance, COD collection health, category allocation &amp; live orders
          </p>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          {/* Motion Segmented Control */}
          <div className="ts-segment-group">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                className={`ts-segment-btn ${range === opt.key ? 'is-active' : ''}`}
                onClick={() => setRange(opt.key)}
              >
                {range === opt.key && (
                  <motion.span
                    layoutId="admin-range-pill"
                    className="ts-segment-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  />
                )}
                {opt.label}
              </button>
            ))}
          </div>

          <Button
            variant="outline-navy"
            size="sm"
            disabled={refreshing}
            onClick={() => fetchAnalytics(range, false)}
            className="d-inline-flex align-items-center gap-1"
          >
            <FiRefreshCw size={14} />
            <span>{refreshing ? 'Syncing...' : 'Refresh'}</span>
          </Button>
        </div>
      </div>

      <div className="ts-analytics-fade" style={{ opacity: refreshing ? 0.65 : 1 }}>
        {/* Row 1: Hero Revenue Portfolio Card + COD Allocation Card (Capitalio Layout) */}
        <Row className="g-4 mb-4">
          <Col lg={8}>
            <Card className="p-4 h-100">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
                <div>
                  <div className="text-muted small fw-medium mb-1">Gross Store Revenue (PKR)</div>
                  <div className="d-flex align-items-baseline flex-wrap gap-2">
                    <span className="display-6 fw-bold text-dark" style={{ letterSpacing: '-0.03em' }}>
                      {formatCurrency(stats.totalRevenue || 0)}
                    </span>
                    <Badge
                      bg="success"
                      className="bg-opacity-10 text-success border border-success border-opacity-25 fw-semibold px-2 py-1 d-inline-flex align-items-center gap-1"
                    >
                      <FiCheckCircle size={12} /> {stats.codCollectionRate || 0}% COD Collected
                    </Badge>
                  </div>
                </div>
                <div className="text-md-end small">
                  <div className="text-muted">Collected: <strong className="text-success">{formatCurrency(stats.paidRevenue || 0)}</strong></div>
                  <div className="text-muted">Pending COD: <strong className="text-warning">{formatCurrency(stats.pendingCodRevenue || 0)}</strong></div>
                </div>
              </div>

              {monthlySales.length === 0 ? (
                <div className="text-muted small py-5 text-center bg-light rounded-3">
                  No non-cancelled orders recorded in this time window yet.
                </div>
              ) : (
                <div style={{ width: '100%', height: 270 }}>
                  <ResponsiveContainer>
                    <ComposedChart data={monthlySales}>
                      <defs>
                        <linearGradient id="capRevGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#2563eb" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                      <XAxis dataKey="label" fontSize={12} stroke={axisStroke} axisLine={false} tickLine={false} />
                      <YAxis yAxisId="left" fontSize={12} stroke={axisStroke} axisLine={false} tickLine={false} />
                      <YAxis yAxisId="right" orientation="right" allowDecimals={false} fontSize={12} stroke={axisStroke} axisLine={false} tickLine={false} />
                      <Tooltip content={<DarkTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Area
                        yAxisId="left"
                        type="monotone"
                        dataKey="revenue"
                        stroke="#2563eb"
                        fill="url(#capRevGrad)"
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

          {/* Right: Order Status Allocation Donut */}
          <Col lg={4}>
            <Card className="p-4 h-100 d-flex flex-column">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h5 className="h6 fw-bold mb-0">Order Allocation</h5>
                <Link to="/admin/orders" className="small fw-semibold d-inline-flex align-items-center gap-1">
                  Orders <FiArrowUpRight size={13} />
                </Link>
              </div>
              <p className="text-muted small mb-3">Distribution across fulfillment stages</p>

              {statusDist.length === 0 ? (
                <div className="text-muted small my-auto text-center">No orders yet.</div>
              ) : (
                <div className="flex-grow-1" style={{ width: '100%', minHeight: 240 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={statusDist}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="46%"
                        innerRadius={56}
                        outerRadius={86}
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

        {/* Row 2: 4 Clean Capitalio-Style KPI Metric Cards */}
        <Row className="g-3 mb-4">
          {secondaryMetrics.map(({ label, value, pill, icon: Icon, color, bg }, idx) => (
            <Col key={label} sm={6} lg={3}>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.28 }}
                className="h-100"
              >
                <Card className="p-3 p-md-4 h-100 ts-kpi-card">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div
                      className="rounded-3 d-flex align-items-center justify-content-center"
                      style={{ width: 38, height: 38, backgroundColor: bg, color }}
                    >
                      <Icon size={18} />
                    </div>
                    <Badge bg="light" text="dark" className="border fw-medium">
                      {pill}
                    </Badge>
                  </div>
                  <div className="text-muted small mb-1">{label}</div>
                  <div className="h4 fw-bold mb-0">{value}</div>
                </Card>
              </motion.div>
            </Col>
          ))}
        </Row>

        {/* Row 3: Category Revenue Breakdown & Top Pakistani Cities */}
        <Row className="g-4 mb-4">
          <Col lg={7}>
            <Card className="p-4 h-100">
              <h5 className="h6 fw-bold mb-3">Category Revenue Breakdown (PKR)</h5>
              {categoryRevenue.length === 0 ? (
                <div className="text-muted small py-5 text-center bg-light rounded-3">
                  Category sales data will populate as orders are placed.
                </div>
              ) : (
                <div style={{ width: '100%', height: 260 }}>
                  <ResponsiveContainer>
                    <BarChart data={categoryRevenue} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridStroke} />
                      <XAxis type="number" fontSize={12} stroke={axisStroke} axisLine={false} tickLine={false} />
                      <YAxis dataKey="category" type="category" width={130} fontSize={12} stroke={axisStroke} axisLine={false} tickLine={false} />
                      <Tooltip content={<DarkTooltip />} />
                      <Bar dataKey="revenue" fill="#2563eb" radius={[0, 6, 6, 0]} maxBarSize={32} name="Revenue" />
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
                <div className="text-muted small py-5 text-center bg-light rounded-3">
                  No regional order data yet.
                </div>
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

        {/* Row 4: Best Sellers + Recent Orders & Low-Stock Action Center */}
        <Row className="g-4">
          <Col lg={5}>
            <Card className="p-4 h-100">
              <h5 className="h6 fw-bold mb-3">Top Performing Products (Units Sold)</h5>
              <div style={{ width: '100%', height: 260 }}>
                <ResponsiveContainer>
                  <BarChart data={bestSellers} layout="vertical" margin={{ left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridStroke} />
                    <XAxis type="number" fontSize={12} stroke={axisStroke} axisLine={false} tickLine={false} />
                    <YAxis dataKey="name" type="category" width={140} fontSize={11} stroke={axisStroke} axisLine={false} tickLine={false} />
                    <Tooltip content={<DarkTooltip />} />
                    <Bar dataKey="sold" fill={topProdBarColor} radius={[0, 6, 6, 0]} maxBarSize={28} name="Units Sold" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </Col>

          <Col lg={7}>
            <Card className="p-4 mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="h6 fw-bold mb-0">Recent Transactions</h5>
                <Link to="/admin/orders" className="small fw-semibold">
                  View All Orders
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
                      <th>Amount</th>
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
                  <FiAlertTriangle className="text-danger" /> Inventory &amp; Inbox Alerts
                </h5>
                <div className="d-flex gap-3">
                  {stats.unreadMessages > 0 && (
                    <Link
                      to="/admin/messages"
                      className="small fw-semibold text-primary d-inline-flex align-items-center gap-1"
                    >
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
    </motion.div>
  );
}

export default AdminDashboardPage;
