import { useEffect, useState, useCallback } from 'react';
import { Card, Table, Form, Badge, Button, Modal } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { FiEye } from 'react-icons/fi';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency } from '../../components/PriceDisplay';

function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [detailModal, setDetailModal] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = search.trim() ? { search: search.trim() } : {};
      const { data } = await api.get('/admin/users', { params });
      setUsers(data.users || []);
    } catch {
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleActive = async (userId) => {
    try {
      const { data } = await api.put(`/admin/users/${userId}/toggle-active`);
      toast.success(data.message);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const openDetails = async (userId) => {
    try {
      const { data } = await api.get(`/admin/users/${userId}`);
      setDetailModal(data);
    } catch {
      toast.error('Failed to load customer details');
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="h4 fw-bold mb-1">Customer Management</h2>
        <p className="text-muted small mb-0">
          Inspect registered customer accounts, order history, and account access
        </p>
      </div>

      <Card className="p-3 mb-4">
        <Form.Control
          size="sm"
          placeholder="Search customers by name, email, or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </Card>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <Card className="overflow-hidden">
          <Table responsive hover className="mb-0 align-middle small">
            <thead className="bg-light text-muted">
              <tr>
                <th className="ps-3">Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Registered</th>
                <th>Status</th>
                <th className="text-end pe-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="ps-3 fw-semibold">{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone}</td>
                  <td>
                    <Badge bg={u.role === 'admin' ? 'dark' : 'primary'}>{u.role}</Badge>
                  </td>
                  <td className="text-muted">
                    {new Date(u.createdAt).toLocaleDateString('en-PK')}
                  </td>
                  <td>
                    <Badge bg={u.isActive ? 'success' : 'danger'}>
                      {u.isActive ? 'Active' : 'Disabled'}
                    </Badge>
                  </td>
                  <td className="text-end pe-3">
                    <div className="d-inline-flex gap-2">
                      <Button variant="outline-primary" size="sm" onClick={() => openDetails(u._id)}>
                        <FiEye size={14} />
                      </Button>
                      <Button
                        variant={u.isActive ? 'outline-danger' : 'outline-success'}
                        size="sm"
                        onClick={() => handleToggleActive(u._id)}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}

      <Modal show={Boolean(detailModal)} onHide={() => setDetailModal(null)} size="lg" centered>
        {detailModal && (
          <>
            <Modal.Header closeButton>
              <Modal.Title className="h5 fw-bold">{detailModal.user.name}</Modal.Title>
            </Modal.Header>
            <Modal.Body className="small">
              <div className="mb-3">
                <div><strong>Email:</strong> {detailModal.user.email}</div>
                <div><strong>Phone:</strong> {detailModal.user.phone}</div>
                <div><strong>Role:</strong> {detailModal.user.role}</div>
              </div>
              <h6 className="fw-bold">Order History ({detailModal.orders.length})</h6>
              {detailModal.orders.length === 0 ? (
                <p className="text-muted">No orders placed by this user.</p>
              ) : (
                <Table size="sm" bordered>
                  <thead className="bg-light">
                    <tr>
                      <th>Order #</th>
                      <th>Date</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detailModal.orders.map((o) => (
                      <tr key={o._id}>
                        <td>{o.orderNumber}</td>
                        <td>{new Date(o.createdAt).toLocaleDateString('en-PK')}</td>
                        <td>{formatCurrency(o.totalAmount)}</td>
                        <td><Badge bg="primary">{o.orderStatus}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Modal.Body>
          </>
        )}
      </Modal>
    </div>
  );
}

export default AdminUsersPage;
