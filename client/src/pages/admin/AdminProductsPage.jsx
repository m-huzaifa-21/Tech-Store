import { useEffect, useState, useCallback } from 'react';
import { Card, Table, Button, Form, Row, Col, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import Pagination from '../../components/Pagination';
import ConfirmModal from '../../components/ConfirmModal';
import { formatCurrency } from '../../components/PriceDisplay';

function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ pages: 1, total: 0 });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (search.trim()) params.search = search.trim();
      if (category) params.category = category;
      if (status) params.status = status;
      const { data } = await api.get('/admin/products', { params });
      setProducts(data.products || []);
      setMeta({ pages: data.pages, total: data.total });
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [page, search, category, status]);

  useEffect(() => {
    api.get('/admin/categories').then(({ data }) => setCategories(data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleToggleActive = async (product) => {
    try {
      await api.put(`/admin/products/${product._id}`, { isActive: !product.isActive });
      toast.success(`Product ${!product.isActive ? 'activated' : 'deactivated'}`);
      fetchProducts();
    } catch {
      toast.error('Failed to update product status');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/products/${deleteTarget._id}`);
      toast.success('Product deleted');
      setDeleteTarget(null);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h2 className="h4 fw-bold mb-1">Product Management</h2>
          <p className="text-muted small mb-0">{meta.total} products in catalog</p>
        </div>
        <Button as={Link} to="/admin/products/add" variant="primary" className="d-inline-flex align-items-center gap-2">
          <FiPlus size={16} /> Add Product
        </Button>
      </div>

      <Card className="p-3 mb-4">
        <Row className="g-2">
          <Col md={5}>
            <Form.Control
              size="sm"
              placeholder="Search by name, brand, or SKU..."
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
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </Form.Select>
          </Col>
          <Col md={3}>
            <Form.Select
              size="sm"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Form.Select>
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
                <th className="ps-3">Product</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Price (PKR)</th>
                <th>Stock</th>
                <th>Status</th>
                <th className="text-end pe-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td className="ps-3">
                    <div className="d-flex align-items-center gap-2">
                      <img
                        src={p.images?.[0]?.url || 'https://placehold.co/60x45/f1f5f9/475569?text=IMG'}
                        alt={p.name}
                        className="rounded-1 bg-light"
                        style={{ width: 48, height: 36, objectFit: 'cover' }}
                      />
                      <div>
                        <div className="fw-semibold text-dark">{p.name}</div>
                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                          {p.brand} {p.isFeatured && <Badge bg="info" className="ms-1">Featured</Badge>}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td><code>{p.SKU}</code></td>
                  <td>{p.category?.name || '—'}</td>
                  <td>
                    <div className="fw-semibold">{formatCurrency(p.discountPrice || p.price)}</div>
                    {p.discountPrice && (
                      <div className="text-muted text-decoration-line-through" style={{ fontSize: '0.75rem' }}>
                        {formatCurrency(p.price)}
                      </div>
                    )}
                  </td>
                  <td>
                    <Badge bg={p.stock === 0 ? 'danger' : p.stock <= 5 ? 'warning' : 'success'}>
                      {p.stock}
                    </Badge>
                  </td>
                  <td>
                    <Form.Check
                      type="switch"
                      checked={p.isActive}
                      onChange={() => handleToggleActive(p)}
                      label={p.isActive ? 'Active' : 'Hidden'}
                    />
                  </td>
                  <td className="text-end pe-3">
                    <div className="d-inline-flex gap-1">
                      <Button
                        as={Link}
                        to={`/admin/products/edit/${p._id}`}
                        variant="outline-primary"
                        size="sm"
                      >
                        <FiEdit2 size={14} />
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => setDeleteTarget(p)}
                      >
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

      <Pagination page={page} pages={meta.pages} onPageChange={setPage} />

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Are you sure you want to permanently delete "${deleteTarget?.name}"?`}
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default AdminProductsPage;
