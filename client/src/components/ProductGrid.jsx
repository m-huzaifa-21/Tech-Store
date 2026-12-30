import { Row, Col } from 'react-bootstrap';
import ProductCard from './ProductCard';
import LoadingSpinner from './LoadingSpinner';
import EmptyState from './EmptyState';

function ProductGrid({
  products = [],
  loading = false,
  onAddToCart,
  onToggleWishlist,
  wishlistIds = [],
  emptyTitle = 'No products found',
  emptyMessage = 'Try adjusting your search or filter criteria.',
}) {
  if (loading) {
    return <LoadingSpinner message="Loading products..." />;
  }

  if (!products.length) {
    return <EmptyState title={emptyTitle} message={emptyMessage} />;
  }

  return (
    <Row className="g-4">
      {products.map((product) => (
        <Col key={product._id} xs={12} sm={6} md={4} lg={3}>
          <ProductCard
            product={product}
            onAddToCart={onAddToCart}
            onToggleWishlist={onToggleWishlist}
            isWishlisted={wishlistIds.includes(product._id)}
          />
        </Col>
      ))}
    </Row>
  );
}

export default ProductGrid;
