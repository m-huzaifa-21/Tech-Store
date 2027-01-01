import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Badge } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import { FiFilter, FiX } from 'react-icons/fi';
import api from '../services/api';
import { useCart } from '../hooks/useCart';
import Breadcrumbs from '../components/Breadcrumbs';
import ProductGrid from '../components/ProductGrid';
import Pagination from '../components/Pagination';
import PageTransition from '../components/PageTransition';

function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart, toggleWishlist, wishlistIds } = useCart();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const brand = searchParams.get('brand') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const sort = searchParams.get('sort') || 'newest';
  const onSale = searchParams.get('onSale') || '';
  const featured = searchParams.get('featured') || '';
  const page = Number(searchParams.get('page') || 1);

  const [priceInputs, setPriceInputs] = useState({ min: minPrice, max: maxPrice });

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setPriceInputs({ min: minPrice, max: maxPrice });
  }, [minPrice, maxPrice]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {};
        if (search) params.search = search;
        if (category) params.category = category;
        if (brand) params.brand = brand;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;
        if (minRating) params.minRating = minRating;
        if (sort) params.sort = sort;
        if (onSale) params.onSale = onSale;
        if (featured) params.featured = featured;
        params.page = page;
        params.limit = 12;

        const { data } = await api.get('/products', { params, signal: controller.signal });
        setProducts(data.products || []);
        setBrands(data.brands || []);
        setMeta({ page: data.page, pages: data.pages, total: data.total });
      } catch (err) {
        if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') return;
        setProducts([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    fetchProducts();
    return () => controller.abort();
  }, [search, category, brand, minPrice, maxPrice, minRating, sort, onSale, featured, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const applyPriceFilter = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (priceInputs.min) next.set('minPrice', priceInputs.min);
    else next.delete('minPrice');
    if (priceInputs.max) next.set('maxPrice', priceInputs.max);
    else next.delete('maxPrice');
    next.delete('page');
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchParams({});
  };

  const hasFilters = Boolean(search || category || brand || minPrice || maxPrice || minRating || onSale || featured);
  const activeFilterCount = [search, category, brand, minPrice, maxPrice, minRating, onSale, featured].filter(Boolean).length;

  return (
    <PageTransition>
      <Container className="py-4">
        <Breadcrumbs items={[{ label: 'Products' }]} />

        <Row className="g-4">
          {/* Sticky Filter Sidebar */}
          <Col lg={3}>
            <Card className="p-3 p-md-4 sticky-lg-top ts-sticky-sidebar">
              <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                <h5 className="h6 fw-bold mb-0 d-flex align-items-center gap-2">
                  <FiFilter size={16} className="text-primary" /> Filters
                  {activeFilterCount > 0 && (
                    <Badge bg="primary" pill>{activeFilterCount}</Badge>
                  )}
                </h5>
                {hasFilters && (
                  <Button variant="link" size="sm" className="p-0 text-danger small" onClick={clearAllFilters}>
                    Reset
                  </Button>
                )}
              </div>

            {/* Category Filter */}
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Category</Form.Label>
              <Form.Select
                size="sm"
                value={category}
                onChange={(e) => updateParam('category', e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            {/* Brand Filter */}
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Brand</Form.Label>
              <Form.Select
                size="sm"
                value={brand}
                onChange={(e) => updateParam('brand', e.target.value)}
              >
                <option value="">All Brands</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            {/* Price Range */}
            <Form onSubmit={applyPriceFilter} className="mb-3">
              <Form.Label className="small fw-semibold">Price Range (PKR)</Form.Label>
              <Row className="g-2 mb-2">
                <Col>
                  <Form.Control
                    size="sm"
                    type="number"
                    min="0"
                    placeholder="Min"
                    value={priceInputs.min}
                    onChange={(e) => setPriceInputs((p) => ({ ...p, min: e.target.value }))}
                  />
                </Col>
                <Col>
                  <Form.Control
                    size="sm"
                    type="number"
                    min="0"
                    placeholder="Max"
                    value={priceInputs.max}
                    onChange={(e) => setPriceInputs((p) => ({ ...p, max: e.target.value }))}
                  />
                </Col>
              </Row>
              <Button type="submit" variant="outline-navy" size="sm" className="w-100">
                Apply Price
              </Button>
            </Form>

            {/* Rating Filter */}
            <Form.Group>
              <Form.Label className="small fw-semibold">Minimum Rating</Form.Label>
              <Form.Select
                size="sm"
                value={minRating}
                onChange={(e) => updateParam('minRating', e.target.value)}
              >
                <option value="">Any Rating</option>
                <option value="4.5">4.5 Stars &amp; Up</option>
                <option value="4">4.0 Stars &amp; Up</option>
                <option value="3">3.0 Stars &amp; Up</option>
              </Form.Select>
            </Form.Group>
          </Card>
        </Col>

        {/* Product Listing */}
        <Col lg={9}>
          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-3">
            <div>
              <h1 className="h4 fw-bold mb-1">
                {search ? `Search results for "${search}"` : 'Electronics Catalog'}
              </h1>
              <p className="text-muted small mb-0">
                Showing {products.length} of {meta.total} products
              </p>
            </div>

            <div className="d-flex align-items-center gap-2">
              <span className="small text-muted text-nowrap">Sort by:</span>
              <Form.Select
                size="sm"
                style={{ width: 190 }}
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
              >
                <option value="newest">Newest Arrivals</option>
                <option value="popular">Popularity</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </Form.Select>
            </div>
          </div>

          {hasFilters && (
            <div className="d-flex flex-wrap gap-2 mb-3">
              {category && (
                <Badge bg="light" text="dark" className="border d-inline-flex align-items-center gap-1 py-2 px-2">
                  Category: {category}
                  <FiX role="button" onClick={() => updateParam('category', '')} />
                </Badge>
              )}
              {brand && (
                <Badge bg="light" text="dark" className="border d-inline-flex align-items-center gap-1 py-2 px-2">
                  Brand: {brand}
                  <FiX role="button" onClick={() => updateParam('brand', '')} />
                </Badge>
              )}
              {search && (
                <Badge bg="light" text="dark" className="border d-inline-flex align-items-center gap-1 py-2 px-2">
                  Search: {search}
                  <FiX role="button" onClick={() => updateParam('search', '')} />
                </Badge>
              )}
            </div>
          )}

          <ProductGrid
            products={products}
            loading={loading}
            onAddToCart={addToCart}
            onToggleWishlist={toggleWishlist}
            wishlistIds={wishlistIds}
          />

          <Pagination
            page={meta.page}
            pages={meta.pages}
            onPageChange={(p) => updateParam('page', String(p))}
          />
        </Col>
      </Row>
      </Container>
    </PageTransition>
  );
}

export default ProductsPage;
