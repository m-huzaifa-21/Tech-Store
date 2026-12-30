import { useState, useEffect } from 'react';
import { Modal, Row, Col, Button, Badge, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FiShoppingCart, FiExternalLink, FiCheck } from 'react-icons/fi';
import PriceDisplay from './PriceDisplay';
import Rating from './Rating';

function QuickViewModal({ product, show, onHide, onAddToCart }) {
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
  }, [product]);

  if (!product) return null;

  const inStock = product.stock > 0;
  const imgUrl =
    product.images?.[0]?.url ||
    'https://placehold.co/600x450/f1f5f9/475569?text=TechStore';
  const specEntries = Object.entries(product.specifications || {}).slice(0, 4);

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton className="border-bottom-0 pb-0">
        <Badge bg="light" text="dark" className="border text-uppercase">
          {product.brand}
        </Badge>
      </Modal.Header>
      <Modal.Body className="pt-2 pb-4 px-4">
        <Row className="g-4 align-items-center">
          <Col md={6}>
            <div
              className="rounded-3 overflow-hidden bg-light"
              style={{ aspectRatio: '4 / 3' }}
            >
              <img
                src={imgUrl}
                alt={product.name}
                className="w-100 h-100"
                style={{ objectFit: 'cover' }}
              />
            </div>
          </Col>
          <Col md={6}>
            <h4 className="fw-bold mb-2">{product.name}</h4>
            <div className="mb-2">
              <Rating value={product.rating} numReviews={product.numReviews} size={15} />
            </div>
            <div className="mb-3">
              <PriceDisplay
                price={product.price}
                discountPrice={product.discountPrice}
                size="lg"
              />
            </div>
            <p className="text-muted small mb-3">{product.description}</p>

            {specEntries.length > 0 && (
              <div className="bg-light rounded-2 p-2 mb-3 small">
                {specEntries.map(([k, v]) => (
                  <div key={k} className="d-flex justify-content-between py-1 border-bottom border-white">
                    <span className="text-muted">{k}</span>
                    <span className="fw-medium text-dark text-end">{v}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="mb-3">
              <Badge bg={inStock ? 'success' : 'secondary'} className="fw-normal">
                {inStock ? (
                  <>
                    <FiCheck className="me-1" /> In Stock ({product.stock} available)
                  </>
                ) : (
                  'Out of Stock'
                )}
              </Badge>
            </div>

            <div className="d-flex align-items-center gap-2 mb-3">
              <Form.Control
                type="number"
                size="sm"
                min={1}
                max={Math.max(1, product.stock)}
                value={qty}
                disabled={!inStock}
                onChange={(e) =>
                  setQty(Math.max(1, Math.min(product.stock, Number(e.target.value) || 1)))
                }
                style={{ width: 72 }}
              />
              <Button
                variant="primary"
                className="flex-grow-1 d-inline-flex align-items-center justify-content-center gap-2"
                disabled={!inStock}
                onClick={() => {
                  if (onAddToCart) onAddToCart(product, qty);
                  onHide();
                }}
              >
                <FiShoppingCart size={16} />
                <span>Add to Cart</span>
              </Button>
            </div>

            <Button
              as={Link}
              to={`/products/${product._id}`}
              variant="outline-navy"
              size="sm"
              className="w-100 d-inline-flex align-items-center justify-content-center gap-1"
              onClick={onHide}
            >
              <span>View Full Specifications &amp; Reviews</span>
              <FiExternalLink size={14} />
            </Button>
          </Col>
        </Row>
      </Modal.Body>
    </Modal>
  );
}

export default QuickViewModal;
