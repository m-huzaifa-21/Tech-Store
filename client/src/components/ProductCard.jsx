import { Card, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FiShoppingCart, FiHeart, FiEye } from 'react-icons/fi';
import PriceDisplay from './PriceDisplay';
import Rating from './Rating';

function ProductCard({
  product,
  onAddToCart,
  onToggleWishlist,
  isWishlisted = false,
}) {
  const inStock = product.stock > 0;
  const imageUrl =
    product.images?.[0]?.url ||
    product.images?.[0] ||
    'https://placehold.co/600x450/f1f5f9/475569?text=TechStore';

  return (
    <Card className="ts-product-card">
      <div className="ts-product-img-wrap">
        <Link to={`/products/${product._id}`} className="w-100 h-100 d-block">
          <img src={imageUrl} alt={product.name} loading="lazy" />
        </Link>
        {onToggleWishlist && (
          <Button
            variant={isWishlisted ? 'danger' : 'light'}
            size="sm"
            className="position-absolute top-0 end-0 m-2 rounded-circle shadow-sm p-2 d-flex align-items-center justify-content-center"
            onClick={() => onToggleWishlist(product._id)}
            aria-label="Toggle wishlist"
          >
            <FiHeart size={15} />
          </Button>
        )}
      </div>

      <Card.Body className="d-flex flex-column p-3">
        <div className="d-flex justify-content-between align-items-center mb-1">
          <span className="text-muted small fw-medium text-uppercase">
            {product.brand}
          </span>
          <Badge bg={inStock ? 'success' : 'secondary'} pill className="fw-normal">
            {inStock ? 'In Stock' : 'Out of Stock'}
          </Badge>
        </div>

        <Card.Title className="h6 mb-2 flex-grow-1">
          <Link
            to={`/products/${product._id}`}
            className="text-dark text-decoration-none"
          >
            {product.name}
          </Link>
        </Card.Title>

        <div className="mb-2">
          <Rating value={product.rating} numReviews={product.numReviews} />
        </div>

        <div className="mb-3">
          <PriceDisplay
            price={product.price}
            discountPrice={product.discountPrice}
            size="sm"
          />
        </div>

        <div className="d-flex gap-2 mt-auto">
          <Button
            variant="primary"
            size="sm"
            className="flex-grow-1 d-inline-flex align-items-center justify-content-center gap-1"
            disabled={!inStock}
            onClick={() => onAddToCart && onAddToCart(product)}
          >
            <FiShoppingCart size={15} />
            <span>{inStock ? 'Add to Cart' : 'Unavailable'}</span>
          </Button>
          <Button
            as={Link}
            to={`/products/${product._id}`}
            variant="outline-secondary"
            size="sm"
            aria-label="View details"
          >
            <FiEye size={15} />
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
}

export default ProductCard;
