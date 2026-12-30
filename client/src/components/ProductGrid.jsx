import { useState } from 'react';
import { Row, Col } from 'react-bootstrap';
import ProductCard from './ProductCard';
import SkeletonProductGrid from './SkeletonProductGrid';
import EmptyState from './EmptyState';
import QuickViewModal from './QuickViewModal';

function ProductGrid({
  products = [],
  loading = false,
  skeletonCount = 8,
  onAddToCart,
  onToggleWishlist,
  wishlistIds = [],
  emptyTitle = 'No products found',
  emptyMessage = 'Try adjusting your search or filter criteria.',
}) {
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  if (loading) {
    return <SkeletonProductGrid count={skeletonCount} />;
  }

  if (!products.length) {
    return <EmptyState title={emptyTitle} message={emptyMessage} />;
  }

  return (
    <>
      <Row className="g-4 ts-fade-up">
        {products.map((product) => (
          <Col key={product._id} xs={12} sm={6} md={4} lg={3}>
            <ProductCard
              product={product}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
              onQuickView={setQuickViewProduct}
              isWishlisted={wishlistIds.includes(product._id)}
            />
          </Col>
        ))}
      </Row>

      <QuickViewModal
        product={quickViewProduct}
        show={Boolean(quickViewProduct)}
        onHide={() => setQuickViewProduct(null)}
        onAddToCart={onAddToCart}
      />
    </>
  );
}

export default ProductGrid;
