import { useEffect, useState, useCallback } from 'react';
import { Card, Table, Form, Row, Col, Button, Badge } from 'react-bootstrap';
import { toast } from 'react-toastify';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

function AdminInventoryPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [edits, setEdits] = useState({});

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (stockFilter) params.stockFilter = stockFilter;
      const { data } = await api.get('/admin/inventory', { params });
      setProducts(data.products || []);
    } catch {
      toast.error('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  }, [search, stockFilter]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const handleSaveStock = async (productId, currentStock) => {
    const newStock = edits[productId] !== undefined ? edits[productId] : currentStock;
    try {
      const { data } = await api.put(`/admin/inventory/${productId}`, { stock: Number(newStock) });
      toast.success(data.message);
      fetchInventory();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Stock update failed');
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="h4 fw-bold mb-1">Inventory Control</h2>
        <p className="text-muted small mb-0">
          Monitor low-stock or out-of-stock SKUs and update quantities in real time
        </p>
      </div>

      <Card className="p-3 mb-4">
        <Row className="g-2">
          <Col md={7}>
            <Form.Control
              size="sm"
              placeholder="Search by SKU, product name, or brand..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Col>
          <Col md={5}>
            <Form.Select
              size="sm"
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
            >
              <option value="">All Stock Levels</option>
              <option value="low">Low Stock (1–5 units)</option>
              <option value="out">Out of Stock (0 units)</option>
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
                <th className="ps-3">SKU</th>
                <th>Product</th>
                <th>Category</th>
                <th>Status</th>
                <th style={{ width: 200 }}>Update Stock</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td className="ps-3"><code>{p.SKU}</code></td>
                  <td className="fw-semibold">{p.name}</td>
                  <td>{p.category?.name || '—'}</td>
                  <td>
                    {p.stock === 0 ? (
                      <Badge bg="danger">Out of Stock</Badge>
                    ) : p.stock <= 5 ? (
                      <Badge bg="warning" text="dark">Low Stock ({p.stock})</Badge>
                    ) : (
                      <Badge bg="success">In Stock ({p.stock})</Badge>
                    )}
                  </td>
                  <td>
                    <div className="d-flex gap-2">
                      <Form.Control
                        type="number"
                        size="sm"
                        min={0}
                        value={edits[p._id] !== undefined ? edits[p._id] : p.stock}
                        onChange={(e) =>
                          setEdits((prev) => ({ ...prev, [p._id]: e.target.value }))
                        }
                        style={{ width: 90 }}
                      />
                      <Button
                        size="sm"
                        variant="outline-primary"
                        onClick={() => handleSaveStock(p._id, p.stock)}
                      >
                        Save
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}
    </div>
  );
}

export default AdminInventoryPage;
