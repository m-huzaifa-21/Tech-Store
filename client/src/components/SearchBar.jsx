import { useState, useEffect, useRef } from 'react';
import { Form, InputGroup, Button, ListGroup, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import api from '../services/api';
import { formatCurrency } from './PriceDisplay';

function SearchBar({ placeholder = 'Search laptops, smartphones, headphones...' }) {
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const trimmed = keyword.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const { data } = await api.get('/products/search', { params: { q: trimmed } });
        setResults(data.products || []);
        setOpen(true);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [keyword]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setOpen(false);
    const trimmed = keyword.trim();
    if (trimmed) {
      navigate(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
  };

  const handleSelectProduct = (productId) => {
    setOpen(false);
    setKeyword('');
    navigate(`/products/${productId}`);
  };

  return (
    <div ref={containerRef} className="position-relative w-100">
      <Form onSubmit={handleSubmit}>
        <InputGroup>
          <Form.Control
            type="search"
            placeholder={placeholder}
            value={keyword}
            onFocus={() => {
              if (results.length > 0) setOpen(true);
            }}
            onChange={(e) => setKeyword(e.target.value)}
            aria-label="Search products"
            autoComplete="off"
          />
          <Button type="submit" variant="primary" aria-label="Submit search">
            {searching ? <Spinner animation="border" size="sm" /> : <FiSearch size={18} />}
          </Button>
        </InputGroup>
      </Form>

      {open && (
        <ListGroup
          className="position-absolute start-0 end-0 mt-1 shadow-lg border rounded-3 overflow-hidden bg-white"
          style={{ zIndex: 1060, maxHeight: 360, overflowY: 'auto', backgroundColor: '#ffffff' }}
        >
          {results.length === 0 ? (
            <ListGroup.Item className="small text-muted py-3 text-center">
              No matching electronics found for &ldquo;{keyword.trim()}&rdquo;
            </ListGroup.Item>
          ) : (
            <>
              {results.map((item) => {
                const effectivePrice =
                  item.discountPrice && item.discountPrice < item.price
                    ? item.discountPrice
                    : item.price;
                return (
                  <ListGroup.Item
                    key={item._id}
                    action
                    type="button"
                    onClick={() => handleSelectProduct(item._id)}
                    className="d-flex align-items-center gap-3 py-2"
                  >
                    <img
                      src={
                        item.images?.[0]?.url ||
                        'https://placehold.co/60x45/f1f5f9/475569?text=TS'
                      }
                      alt={item.name}
                      className="rounded-2 bg-light flex-shrink-0"
                      style={{ width: 44, height: 34, objectFit: 'cover' }}
                    />
                    <div className="flex-grow-1 min-w-0">
                      <div className="small fw-semibold text-dark text-truncate">
                        {item.name}
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                        {item.brand}
                      </div>
                    </div>
                    <div className="small fw-bold text-primary text-nowrap">
                      {formatCurrency(effectivePrice)}
                    </div>
                  </ListGroup.Item>
                );
              })}
              <ListGroup.Item
                action
                type="button"
                onClick={handleSubmit}
                className="text-center small fw-semibold text-primary bg-light py-2"
              >
                View all search results for &ldquo;{keyword.trim()}&rdquo;
              </ListGroup.Item>
            </>
          )}
        </ListGroup>
      )}
    </div>
  );
}

export default SearchBar;
