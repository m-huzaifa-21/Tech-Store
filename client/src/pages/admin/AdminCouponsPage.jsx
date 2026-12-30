import { useEffect, useState } from 'react';
import { Card, Table, Button, Modal, Form, Row, Col, Badge } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConfirmModal from '../../components/ConfirmModal';
import { formatCurrency } from '../../components/PriceDisplay';

function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: 10,
    minimumOrderAmount: 0,
    maximumDiscount: '',
    expiryDate: '',
    usageLimit: '',
    isActive: true,
  });

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/coupons');
      setCoupons(data.coupons || []);
    } catch {
      toast.error('Failed to load coupons');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      code: '',
      discountType: 'percentage',
      discountValue: 10,
      minimumOrderAmount: 0,
      maximumDiscount: '',
      expiryDate: '',
      usageLimit: '',
      isActive: true,
    });
    setShowModal(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      code: c.code,
      discountType: c.discountType,
      discountValue: c.discountValue,
      minimumOrderAmount: c.minimumOrderAmount || 0,
      maximumDiscount: c.maximumDiscount ?? '',
      expiryDate: c.expiryDate ? new Date(c.expiryDate).toISOString().slice(0, 10) : '',
      usageLimit: c.usageLimit ?? '',
      isActive: c.isActive,
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/admin/coupons/${editing._id}`, form);
        toast.success('Coupon updated');
      } else {
        await api.post('/admin/coupons', form);
        toast.success('Coupon created');
      }
      setShowModal(false);
      fetchCoupons();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/coupons/${deleteTarget._id}`);
      toast.success('Coupon deleted');
      setDeleteTarget(null);
      fetchCoupons();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h2 className="h4 fw-bold mb-1">Coupon Management</h2>
          <p className="text-muted small mb-0">
            Create percentage or fixed PKR promo codes with expiry and usage caps
          </p>
        </div>
        <Button variant="primary" onClick={openCreate} className="d-inline-flex align-items-center gap-2">
          <FiPlus size={16} /> Create Coupon
        </Button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <Card className="overflow-hidden">
          <Table responsive hover className="mb-0 align-middle small">
            <thead className="bg-light text-muted">
              <tr>
                <th className="ps-3">Code</th>
                <th>Discount</th>
                <th>Min Order</th>
                <th>Usage</th>
                <th>Expiry</th>
                <th>Status</th>
                <th className="text-end pe-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c._id}>
                  <td className="ps-3 fw-bold"><code>{c.code}</code></td>
                  <td>
                    {c.discountType === 'percentage'
                      ? `${c.discountValue}%${c.maximumDiscount ? ` (max ${formatCurrency(c.maximumDiscount)})` : ''}`
                      : formatCurrency(c.discountValue)}
                  </td>
                  <td>{formatCurrency(c.minimumOrderAmount)}</td>
                  <td>{c.usedCount} / {c.usageLimit ?? '∞'}</td>
                  <td>{new Date(c.expiryDate).toLocaleDateString('en-PK')}</td>
                  <td>
                    <Badge bg={c.isActive ? 'success' : 'secondary'}>
                      {c.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="text-end pe-3">
                    <div className="d-inline-flex gap-1">
                      <Button variant="outline-primary" size="sm" onClick={() => openEdit(c)}>
                        <FiEdit2 size={14} />
                      </Button>
                      <Button variant="outline-danger" size="sm" onClick={() => setDeleteTarget(c)}>
                        <FiTrash2 size={14} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Form onSubmit={handleSave}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold">
              {editing ? 'Edit Coupon' : 'Create Coupon'}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row className="g-3">
              <Col sm={6}>
                <Form.Label className="small fw-semibold">Code *</Form.Label>
                <Form.Control
                  required
                  placeholder="EID2026"
                  value={form.code}
                  onChange={(e) => setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                />
              </Col>
              <Col sm={6}>
                <Form.Label className="small fw-semibold">Discount Type *</Form.Label>
                <Form.Select
                  value={form.discountType}
                  onChange={(e) => setForm((p) => ({ ...p, discountType: e.target.value }))}
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (PKR)</option>
                </Form.Select>
              </Col>
              <Col sm={6}>
                <Form.Label className="small fw-semibold">Discount Value *</Form.Label>
                <Form.Control
                  type="number"
                  min={1}
                  required
                  value={form.discountValue}
                  onChange={(e) => setForm((p) => ({ ...p, discountValue: e.target.value }))}
                />
              </Col>
              <Col sm={6}>
                <Form.Label className="small fw-semibold">Min Order Amount (PKR)</Form.Label>
                <Form.Control
                  type="number"
                  min={0}
                  value={form.minimumOrderAmount}
                  onChange={(e) => setForm((p) => ({ ...p, minimumOrderAmount: e.target.value }))}
                />
              </Col>
              <Col sm={6}>
                <Form.Label className="small fw-semibold">Max Discount (PKR, optional)</Form.Label>
                <Form.Control
                  type="number"
                  min={0}
                  value={form.maximumDiscount}
                  onChange={(e) => setForm((p) => ({ ...p, maximumDiscount: e.target.value }))}
                />
              </Col>
              <Col sm={6}>
                <Form.Label className="small fw-semibold">Usage Limit (optional)</Form.Label>
                <Form.Control
                  type="number"
                  min={1}
                  value={form.usageLimit}
                  onChange={(e) => setForm((p) => ({ ...p, usageLimit: e.target.value }))}
                />
              </Col>
              <Col xs={12}>
                <Form.Label className="small fw-semibold">Expiry Date *</Form.Label>
                <Form.Control
                  type="date"
                  required
                  value={form.expiryDate}
                  onChange={(e) => setForm((p) => ({ ...p, expiryDate: e.target.value }))}
                />
              </Col>
              <Col xs={12}>
                <Form.Check
                  type="switch"
                  label="Active"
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
            <Button type="submit" variant="primary">
              Save Coupon
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Delete Coupon"
        message={`Delete promo code "${deleteTarget?.code}"?`}
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default AdminCouponsPage;
