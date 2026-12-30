import { useEffect, useState } from 'react';
import { Card, Form, Row, Col, Button, InputGroup } from 'react-bootstrap';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiPlus, FiTrash2, FiUpload, FiArrowLeft } from 'react-icons/fi';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

function AdminProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    brand: '',
    category: '',
    SKU: '',
    price: '',
    discountPrice: '',
    stock: 0,
    isFeatured: false,
    isActive: true,
  });

  const [images, setImages] = useState([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [specs, setSpecs] = useState([{ key: 'Processor', value: '' }]);
  const [variants, setVariants] = useState([]);

  useEffect(() => {
    api.get('/admin/categories').then(({ data }) => {
      setCategories(data.categories || []);
    });

    if (isEdit) {
      api
        .get(`/admin/products/${id}`)
        .then(({ data }) => {
          const p = data.product;
          setForm({
            name: p.name || '',
            slug: p.slug || '',
            description: p.description || '',
            brand: p.brand || '',
            category: p.category?._id || p.category || '',
            SKU: p.SKU || '',
            price: p.price ?? '',
            discountPrice: p.discountPrice ?? '',
            stock: p.stock ?? 0,
            isFeatured: Boolean(p.isFeatured),
            isActive: Boolean(p.isActive),
          });
          setImages(p.images || []);
          const specEntries = Object.entries(p.specifications || {}).map(([k, v]) => ({
            key: k,
            value: v,
          }));
          setSpecs(specEntries.length ? specEntries : [{ key: '', value: '' }]);
          setVariants(
            (p.variants || []).map((v) => ({
              name: v.name,
              optionsText: (v.options || []).join(', '),
            }))
          );
        })
        .catch(() => toast.error('Failed to load product'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post('/admin/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setImages((prev) => [...prev, { url: data.url, alt: form.name || 'Product image' }]);
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setImages((prev) => [...prev, { url: imageUrlInput.trim(), alt: form.name || 'Product image' }]);
    setImageUrlInput('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const specifications = {};
    specs.forEach(({ key, value }) => {
      if (key.trim() && value.trim()) {
        specifications[key.trim()] = value.trim();
      }
    });

    const formattedVariants = variants
      .filter((v) => v.name.trim() && v.optionsText.trim())
      .map((v) => ({
        name: v.name.trim(),
        options: v.optionsText
          .split(',')
          .map((o) => o.trim())
          .filter(Boolean),
      }));

    const payload = {
      ...form,
      images,
      specifications,
      variants: formattedVariants,
    };

    try {
      if (isEdit) {
        await api.put(`/admin/products/${id}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/admin/products', payload);
        toast.success('Product created');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="d-flex align-items-center gap-3 mb-4">
        <Button as={Link} to="/admin/products" variant="outline-secondary" size="sm">
          <FiArrowLeft />
        </Button>
        <h2 className="h4 fw-bold mb-0">{isEdit ? 'Edit Product' : 'Add New Product'}</h2>
      </div>

      <Form onSubmit={handleSubmit}>
        <Row className="g-4">
          <Col lg={8}>
            <Card className="p-4 mb-4">
              <h5 className="h6 fw-bold mb-3">Basic Information</h5>
              <Row className="g-3">
                <Col md={8}>
                  <Form.Label className="small fw-semibold">Product Name *</Form.Label>
                  <Form.Control
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </Col>
                <Col md={4}>
                  <Form.Label className="small fw-semibold">Slug (auto if blank)</Form.Label>
                  <Form.Control
                    value={form.slug}
                    onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                  />
                </Col>
                <Col md={4}>
                  <Form.Label className="small fw-semibold">Brand *</Form.Label>
                  <Form.Control
                    required
                    value={form.brand}
                    onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
                  />
                </Col>
                <Col md={4}>
                  <Form.Label className="small fw-semibold">Category *</Form.Label>
                  <Form.Select
                    required
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </Form.Select>
                </Col>
                <Col md={4}>
                  <Form.Label className="small fw-semibold">SKU *</Form.Label>
                  <Form.Control
                    required
                    placeholder="e.g. TS-LAP-010"
                    value={form.SKU}
                    onChange={(e) => setForm((p) => ({ ...p, SKU: e.target.value }))}
                  />
                </Col>
                <Col xs={12}>
                  <Form.Label className="small fw-semibold">Description *</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    required
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  />
                </Col>
              </Row>
            </Card>

            {/* Specifications */}
            <Card className="p-4 mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="h6 fw-bold mb-0">Technical Specifications</h5>
                <Button
                  type="button"
                  variant="outline-primary"
                  size="sm"
                  onClick={() => setSpecs((prev) => [...prev, { key: '', value: '' }])}
                >
                  <FiPlus size={14} /> Add Spec
                </Button>
              </div>
              {specs.map((spec, idx) => (
                <Row key={idx} className="g-2 mb-2">
                  <Col sm={5}>
                    <Form.Control
                      size="sm"
                      placeholder="Attribute (e.g. RAM, Display)"
                      value={spec.key}
                      onChange={(e) =>
                        setSpecs((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, key: e.target.value } : s))
                        )
                      }
                    />
                  </Col>
                  <Col sm={6}>
                    <Form.Control
                      size="sm"
                      placeholder="Value (e.g. 16GB DDR5)"
                      value={spec.value}
                      onChange={(e) =>
                        setSpecs((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, value: e.target.value } : s))
                        )
                      }
                    />
                  </Col>
                  <Col sm={1}>
                    <Button
                      type="button"
                      variant="outline-danger"
                      size="sm"
                      onClick={() => setSpecs((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <FiTrash2 size={14} />
                    </Button>
                  </Col>
                </Row>
              ))}
            </Card>

            {/* Variants */}
            <Card className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="h6 fw-bold mb-0">Product Variants</h5>
                <Button
                  type="button"
                  variant="outline-primary"
                  size="sm"
                  onClick={() =>
                    setVariants((prev) => [...prev, { name: '', optionsText: '' }])
                  }
                >
                  <FiPlus size={14} /> Add Variant
                </Button>
              </div>
              {variants.map((v, idx) => (
                <Row key={idx} className="g-2 mb-2">
                  <Col sm={4}>
                    <Form.Control
                      size="sm"
                      placeholder="Name (e.g. Color)"
                      value={v.name}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item))
                        )
                      }
                    />
                  </Col>
                  <Col sm={7}>
                    <Form.Control
                      size="sm"
                      placeholder="Comma-separated options (e.g. Black, Silver)"
                      value={v.optionsText}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, optionsText: e.target.value } : item
                          )
                        )
                      }
                    />
                  </Col>
                  <Col sm={1}>
                    <Button
                      type="button"
                      variant="outline-danger"
                      size="sm"
                      onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <FiTrash2 size={14} />
                    </Button>
                  </Col>
                </Row>
              ))}
            </Card>
          </Col>

          <Col lg={4}>
            <Card className="p-4 mb-4">
              <h5 className="h6 fw-bold mb-3">Pricing &amp; Inventory</h5>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">Price (PKR) *</Form.Label>
                <Form.Control
                  type="number"
                  min={0}
                  required
                  value={form.price}
                  onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">Discount Price (PKR, optional)</Form.Label>
                <Form.Control
                  type="number"
                  min={0}
                  value={form.discountPrice}
                  onChange={(e) => setForm((p) => ({ ...p, discountPrice: e.target.value }))}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">Stock Quantity *</Form.Label>
                <Form.Control
                  type="number"
                  min={0}
                  required
                  value={form.stock}
                  onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                />
              </Form.Group>
              <Form.Check
                type="switch"
                label="Featured Product"
                className="mb-2"
                checked={form.isFeatured}
                onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
              />
              <Form.Check
                type="switch"
                label="Active (Visible in Store)"
                checked={form.isActive}
                onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
              />
            </Card>

            <Card className="p-4 mb-4">
              <h5 className="h6 fw-bold mb-3">Product Images</h5>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold d-flex align-items-center gap-1">
                  <FiUpload size={14} /> Upload Image File
                </Form.Label>
                <Form.Control
                  type="file"
                  size="sm"
                  accept="image/*"
                  disabled={uploading}
                  onChange={handleFileUpload}
                />
              </Form.Group>
              <InputGroup size="sm" className="mb-3">
                <Form.Control
                  placeholder="Or paste image URL..."
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                />
                <Button type="button" variant="outline-secondary" onClick={handleAddImageUrl}>
                  Add
                </Button>
              </InputGroup>
              <div className="d-flex flex-wrap gap-2">
                {images.map((img, idx) => (
                  <div key={idx} className="position-relative border rounded-2 overflow-hidden" style={{ width: 72, height: 56 }}>
                    <img src={img.url} alt="" className="w-100 h-100" style={{ objectFit: 'cover' }} />
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      className="position-absolute top-0 end-0 p-0 px-1"
                      style={{ fontSize: '0.65rem' }}
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      &times;
                    </Button>
                  </div>
                ))}
              </div>
            </Card>

            <Button type="submit" variant="primary" size="lg" className="w-100" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
            </Button>
          </Col>
        </Row>
      </Form>
    </div>
  );
}

export default AdminProductFormPage;
