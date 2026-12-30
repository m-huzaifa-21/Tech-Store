import { useEffect, useState } from 'react';
import { Card, Table, Button, Modal, Form, Badge } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConfirmModal from '../../components/ConfirmModal';

function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({ name: '', slug: '', description: '', image: '', isActive: true });

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/categories');
      setCategories(data.categories || []);
    } catch {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', slug: '', description: '', image: '', isActive: true });
    setShowModal(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      image: cat.image || '',
      isActive: cat.isActive,
    });
    setShowModal(true);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post('/admin/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((p) => ({ ...p, image: data.url }));
      toast.success('Category image uploaded');
    } catch {
      toast.error('Upload failed');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/admin/categories/${editing._id}`, form);
        toast.success('Category updated');
      } else {
        await api.post('/admin/categories', form);
        toast.success('Category created');
      }
      setShowModal(false);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/categories/${deleteTarget._id}`);
      toast.success('Category deleted');
      setDeleteTarget(null);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h2 className="h4 fw-bold mb-1">Category Management</h2>
          <p className="text-muted small mb-0">
            Organize electronics categories and manage storefront visibility
          </p>
        </div>
        <Button variant="primary" onClick={openCreate} className="d-inline-flex align-items-center gap-2">
          <FiPlus size={16} /> Add Category
        </Button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <Card className="overflow-hidden">
          <Table responsive hover className="mb-0 align-middle small">
            <thead className="bg-light text-muted">
              <tr>
                <th className="ps-3">Category</th>
                <th>Slug</th>
                <th>Products</th>
                <th>Status</th>
                <th className="text-end pe-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat._id}>
                  <td className="ps-3">
                    <div className="d-flex align-items-center gap-2">
                      {cat.image && (
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="rounded-1"
                          style={{ width: 40, height: 40, objectFit: 'cover' }}
                        />
                      )}
                      <div>
                        <div className="fw-semibold">{cat.name}</div>
                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                          {cat.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td><code>{cat.slug}</code></td>
                  <td><Badge bg="secondary">{cat.productCount}</Badge></td>
                  <td>
                    <Badge bg={cat.isActive ? 'success' : 'secondary'}>
                      {cat.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="text-end pe-3">
                    <div className="d-inline-flex gap-1">
                      <Button variant="outline-primary" size="sm" onClick={() => openEdit(cat)}>
                        <FiEdit2 size={14} />
                      </Button>
                      <Button variant="outline-danger" size="sm" onClick={() => setDeleteTarget(cat)}>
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
              {editing ? 'Edit Category' : 'Add Category'}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Name *</Form.Label>
              <Form.Control
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Slug (auto if blank)</Form.Label>
              <Form.Control
                value={form.slug}
                onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Image URL or Upload</Form.Label>
              <Form.Control
                className="mb-2"
                placeholder="https://..."
                value={form.image}
                onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
              />
              <Form.Control type="file" size="sm" accept="image/*" onChange={handleUpload} />
            </Form.Group>
            <Form.Check
              type="switch"
              label="Active"
              checked={form.isActive}
              onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
            />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Delete category "${deleteTarget?.name}"? Categories with assigned products cannot be deleted.`}
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default AdminCategoriesPage;
