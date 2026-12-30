import { useEffect, useState, useCallback } from 'react';
import { Card, Table, Button, Modal, Form, Row, Col, Badge } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit2, FiTrash2, FiPlay, FiSquare } from 'react-icons/fi';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConfirmModal from '../../components/ConfirmModal';
import { formatCurrency } from '../../components/PriceDisplay';

const PROMO_LABELS = [
  'SALE',
  'LIMITED TIME OFFER',
  'SPECIAL DISCOUNT',
  'BEST DEAL',
  'FLASH SALE',
  'NEW ARRIVAL',
];

const toLocalInput = (dateVal) => {
  if (!dateVal) return '';
  const d = new Date(dateVal);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

function AdminPromotionsPage() {
  const [promotions, setPromotions] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [productSearch, setProductSearch] = useState('');
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    badgeLabel: 'FLASH SALE',
    discountType: 'percentage',
    discountValue: 15,
    products: [],
    bannerImage: '',
    showOnHomepage: true,
    startDate: '',
    endDate: '',
    isActive: true,
  });

  const fetchPromotions = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;
      if (typeFilter) params.discountType = typeFilter;
      const { data } = await api.get('/admin/promotions', { params });
      setPromotions(data.promotions || []);
    } catch {
      toast.error('Failed to load promotions');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, typeFilter]);

  useEffect(() => {
    fetchPromotions();
  }, [fetchPromotions]);

  useEffect(() => {
    api
      .get('/admin/products', { params: { limit: 50 } })
      .then(({ data }) => setAllProducts(data.products || []))
      .catch(() => {});
  }, []);

  const openCreate = () => {
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    setEditing(null);
    setProductSearch('');
    setForm({
      title: '',
      description: '',
      badgeLabel: 'FLASH SALE',
      discountType: 'percentage',
      discountValue: 15,
      products: [],
      bannerImage: '',
      showOnHomepage: true,
      startDate: toLocalInput(now),
      endDate: toLocalInput(nextWeek),
      isActive: true,
    });
    setShowModal(true);
  };

  const openEdit = (promo) => {
    setEditing(promo);
    setProductSearch('');
    setForm({
      title: promo.title,
      description: promo.description || '',
      badgeLabel: promo.badgeLabel || 'SALE',
      discountType: promo.discountType,
      discountValue: promo.discountValue,
      products: (promo.products || []).map((p) => (typeof p === 'object' ? p._id : p)),
      bannerImage: promo.bannerImage || '',
      showOnHomepage: Boolean(promo.showOnHomepage),
      startDate: toLocalInput(promo.startDate),
      endDate: toLocalInput(promo.endDate),
      isActive: Boolean(promo.isActive),
    });
    setShowModal(true);
  };

  const toggleProductSelection = (productId) => {
    setForm((prev) => {
      const exists = prev.products.includes(productId);
      return {
        ...prev,
        products: exists
          ? prev.products.filter((id) => id !== productId)
          : [...prev.products, productId],
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (form.products.length === 0) {
      toast.error('Please select at least one product');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        discountValue: Number(form.discountValue),
        startDate: new Date(form.startDate).toISOString(),
        endDate: new Date(form.endDate).toISOString(),
      };
      if (editing) {
        await api.put(`/admin/promotions/${editing._id}`, payload);
        toast.success('Promotion updated');
      } else {
        await api.post('/admin/promotions', payload);
        toast.success('Promotion created');
      }
      setShowModal(false);
      fetchPromotions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save promotion');
    } finally {
      setSaving(false);
    }
  };

  const handleAction = async (id, action) => {
    try {
      const { data } = await api.put(`/admin/promotions/${id}/${action}`);
      toast.success(data.message);
      fetchPromotions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/promotions/${deleteTarget._id}`);
      toast.success('Promotion deleted');
      setDeleteTarget(null);
      fetchPromotions();
    } catch {
      toast.error('Delete failed');
    }
  };

  const filteredProducts = allProducts.filter((p) => {
    if (!productSearch.trim()) return true;
    const q = productSearch.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.SKU.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h2 className="h4 fw-bold mb-1">Promotions &amp; Sales</h2>
          <p className="text-muted small mb-0">
            Schedule flash sales, promotional badges, and time-limited discounts without overwriting original prices
          </p>
        </div>
        <Button variant="primary" onClick={openCreate} className="d-inline-flex align-items-center gap-2">
          <FiPlus size={16} /> Create Promotion
        </Button>
      </div>

      {/* Filter Bar (Fixoria-inspired) */}
      <Card className="p-3 mb-4">
        <Row className="g-2">
          <Col md={5}>
            <Form.Control
              size="sm"
              placeholder="Search promotions by title, label, or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Col>
          <Col md={4}>
            <Form.Select
              size="sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Expired">Expired</option>
              <option value="Inactive">Inactive</option>
            </Form.Select>
          </Col>
          <Col md={3}>
            <Form.Select
              size="sm"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="">All Discount Types</option>
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Amount (PKR)</option>
            </Form.Select>
          </Col>
        </Row>
      </Card>

      {loading ? (
        <LoadingSpinner />
      ) : promotions.length === 0 ? (
        <Card className="p-5 text-center text-muted">
          No promotions found. Click &ldquo;Create Promotion&rdquo; to launch a campaign.
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <Table responsive hover className="mb-0 align-middle small">
            <thead className="bg-light text-muted">
              <tr>
                <th className="ps-3">Campaign</th>
                <th>Discount</th>
                <th>Products</th>
                <th>Schedule</th>
                <th>Status</th>
                <th>Active</th>
                <th className="text-end pe-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {promotions.map((promo) => {
                const st = promo.computedStatus || 'Inactive';
                const pillClass = `ts-status-pill is-${st.toLowerCase()}`;
                return (
                  <tr key={promo._id}>
                    <td className="ps-3" style={{ maxWidth: 280 }}>
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <span className="fw-bold text-dark">{promo.title}</span>
                        <Badge bg="warning" text="dark" style={{ fontSize: '0.68rem' }}>
                          {promo.badgeLabel}
                        </Badge>
                      </div>
                      {promo.description && (
                        <div className="text-muted text-truncate" style={{ fontSize: '0.76rem' }}>
                          {promo.description}
                        </div>
                      )}
                    </td>
                    <td className="fw-semibold">
                      {promo.discountType === 'percentage'
                        ? `${promo.discountValue}% Off`
                        : `${formatCurrency(promo.discountValue)} Off`}
                    </td>
                    <td>
                      <Badge bg="light" text="dark" className="border">
                        {promo.products?.length || 0} item(s)
                      </Badge>
                    </td>
                    <td className="text-muted text-nowrap" style={{ fontSize: '0.78rem' }}>
                      <div>{new Date(promo.startDate).toLocaleDateString('en-PK')}</div>
                      <div>to {new Date(promo.endDate).toLocaleDateString('en-PK')}</div>
                    </td>
                    <td>
                      <span className={pillClass}>&bull; {st}</span>
                    </td>
                    <td>
                      <Form.Check
                        type="switch"
                        checked={promo.isActive}
                        onChange={() => handleAction(promo._id, 'toggle')}
                        aria-label="Toggle promotion active"
                      />
                    </td>
                    <td className="text-end pe-3">
                      <div className="d-inline-flex gap-1">
                        {st !== 'Active' && (
                          <Button
                            variant="outline-success"
                            size="sm"
                            title="Start Now"
                            onClick={() => handleAction(promo._id, 'start-now')}
                          >
                            <FiPlay size={13} />
                          </Button>
                        )}
                        {st === 'Active' && (
                          <Button
                            variant="outline-warning"
                            size="sm"
                            title="End Now"
                            onClick={() => handleAction(promo._id, 'end-now')}
                          >
                            <FiSquare size={13} />
                          </Button>
                        )}
                        <Button variant="outline-primary" size="sm" onClick={() => openEdit(promo)}>
                          <FiEdit2 size={13} />
                        </Button>
                        <Button variant="outline-danger" size="sm" onClick={() => setDeleteTarget(promo)}>
                          <FiTrash2 size={13} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Card>
      )}

      {/* Create / Edit Promotion Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
        <Form onSubmit={handleSave}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold">
              {editing ? 'Edit Promotion' : 'Create New Promotion'}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row className="g-3 mb-3">
              <Col md={7}>
                <Form.Label className="small fw-semibold">Promotion Title *</Form.Label>
                <Form.Control
                  required
                  placeholder="e.g. Weekend Flash Sale"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                />
              </Col>
              <Col md={5}>
                <Form.Label className="small fw-semibold">Promotional Label *</Form.Label>
                <Form.Select
                  value={form.badgeLabel}
                  onChange={(e) => setForm((p) => ({ ...p, badgeLabel: e.target.value }))}
                >
                  {PROMO_LABELS.map((lbl) => (
                    <option key={lbl} value={lbl}>
                      {lbl}
                    </option>
                  ))}
                </Form.Select>
              </Col>
              <Col xs={12}>
                <Form.Label className="small fw-semibold">Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  placeholder="Short promotional copy shown on homepage banners..."
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                />
              </Col>
              <Col sm={6}>
                <Form.Label className="small fw-semibold">Discount Type *</Form.Label>
                <Form.Select
                  value={form.discountType}
                  onChange={(e) => setForm((p) => ({ ...p, discountType: e.target.value }))}
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount Off (PKR)</option>
                </Form.Select>
              </Col>
              <Col sm={6}>
                <Form.Label className="small fw-semibold">
                  Discount Value ({form.discountType === 'percentage' ? '%' : 'PKR'}) *
                </Form.Label>
                <Form.Control
                  type="number"
                  min={1}
                  max={form.discountType === 'percentage' ? 95 : undefined}
                  required
                  value={form.discountValue}
                  onChange={(e) => setForm((p) => ({ ...p, discountValue: e.target.value }))}
                />
              </Col>
              <Col sm={6}>
                <Form.Label className="small fw-semibold">Start Date &amp; Time *</Form.Label>
                <Form.Control
                  type="datetime-local"
                  required
                  value={form.startDate}
                  onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                />
              </Col>
              <Col sm={6}>
                <Form.Label className="small fw-semibold">End Date &amp; Time *</Form.Label>
                <Form.Control
                  type="datetime-local"
                  required
                  value={form.endDate}
                  onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                />
              </Col>
              <Col xs={12}>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <Form.Label className="small fw-semibold mb-0">
                    Select Products ({form.products.length} selected) *
                  </Form.Label>
                  <Form.Control
                    size="sm"
                    placeholder="Filter products..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    style={{ width: 220 }}
                  />
                </div>
                <div
                  className="border rounded-3 p-2"
                  style={{ maxHeight: 190, overflowY: 'auto' }}
                >
                  {filteredProducts.map((prod) => (
                    <Form.Check
                      key={prod._id}
                      type="checkbox"
                      id={`promo-prod-${prod._id}`}
                      className="small py-1"
                      checked={form.products.includes(prod._id)}
                      onChange={() => toggleProductSelection(prod._id)}
                      label={`${prod.name} (${prod.SKU}) — ${formatCurrency(prod.price)}`}
                    />
                  ))}
                </div>
              </Col>
              <Col sm={6}>
                <Form.Check
                  type="switch"
                  label="Show Banner on Homepage"
                  checked={form.showOnHomepage}
                  onChange={(e) => setForm((p) => ({ ...p, showOnHomepage: e.target.checked }))}
                />
              </Col>
              <Col sm={6}>
                <Form.Check
                  type="switch"
                  label="Promotion Enabled (Active)"
                  checked={form.isActive}
                  onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                />
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Update Promotion' : 'Create Promotion'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Delete Promotion"
        message={`Delete "${deleteTarget?.title}"? Affected products will immediately return to their original prices.`}
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default AdminPromotionsPage;
