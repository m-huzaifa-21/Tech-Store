import { useState } from 'react';
import { Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { FiShoppingCart, FiHeart, FiEye, FiCheck } from 'react-icons/fi';
import PriceDisplay from './PriceDisplay';
import Rating from './Rating';

function ProductCard({
  product,
  layoutPrefix = 'grid',
  onAddToCart,
  onToggleWishlist,
  onExpand,
  isWishlisted = false,
}) {
  const [justAdded, setJustAdded] = useState(false);
  const inStock = product.stock > 0;
  const cardLayoutId = `${layoutPrefix}-product-${product._id}`;

  const imageUrl =
    product.images?.[0]?.url ||
    product.images?.[0] ||
    'https://placehold.co/600x450/f1f5f9/475569?text=TechStore';

  const hasDiscount =
    product.discountPrice &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const handleAdd = async (e) => {
    e.stopPropagation();
    if (!onAddToCart || !inStock) return;
    await onAddToCart(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <motion.div
      layoutId={cardLayoutId}
      onClick={() => onExpand && onExpand({ product, layoutId: cardLayoutId })}
      className="card ts-product-card cursor-pointer"
      style={{ cursor: 'pointer' }}
      whileHover={{ y: -5 }}
      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
    >
      <div className="ts-product-img-wrap">
        <motion.img
          layoutId={`image-${cardLayoutId}`}
          src={imageUrl}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = 'https://placehold.co/600x450/f1f5f9/475569?text=TechStore';
          }}
        />

        <div className="position-absolute top-0 start-0 m-2 d-flex flex-column align-items-start gap-1">
          {product.activePromotion?.badgeLabel && (
            <Badge
              bg="warning"
              text="dark"
              className="px-2 py-1 fw-bold shadow-sm"
              style={{ fontSize: '0.68rem', letterSpacing: '0.03em' }}
            >
              {product.activePromotion.badgeLabel}
            </Badge>
          )}
          {hasDiscount && (
            <Badge
              bg="danger"
              pill
              className="px-2 py-1 fw-semibold shadow-sm"
              style={{ fontSize: '0.72rem' }}
            >
              -{discountPct}%
            </Badge>
          )}
        </div>

        {onToggleWishlist && (
          <Button
            variant={isWishlisted ? 'danger' : 'light'}
            size="sm"
            className={`position-absolute top-0 end-0 m-2 rounded-circle shadow-sm p-2 d-flex align-items-center justify-content-center ${
              isWishlisted ? 'ts-wish-active' : ''
            }`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product._id);
            }}
            aria-label="Toggle wishlist"
          >
            <FiHeart size={15} />
          </Button>
        )}

        <div className="ts-quick-actions">
          <span className="btn btn-light btn-sm shadow-sm px-3 fw-medium d-inline-flex align-items-center gap-1">
            <FiEye size={14} /> Expand Preview
          </span>
        </div>
      </div>

      <div className="card-body d-flex flex-column p-3">
        <div className="d-flex justify-content-between align-items-center mb-1">
          <motion.span
            layoutId={`brand-${cardLayoutId}`}
            className="text-muted small fw-medium text-uppercase"
          >
            {product.brand}
          </motion.span>
          <Badge bg={inStock ? 'success' : 'secondary'} pill className="fw-normal">
            {inStock ? 'In Stock' : 'Out of Stock'}
          </Badge>
        </div>

        <motion.h6
          layoutId={`title-${cardLayoutId}`}
          className="card-title h6 mb-2 flex-grow-1 text-dark fw-semibold"
        >
          {product.name}
        </motion.h6>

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
            variant={justAdded ? 'success' : 'primary'}
            size="sm"
            className="flex-grow-1 d-inline-flex align-items-center justify-content-center gap-1"
            disabled={!inStock}
            onClick={handleAdd}
          >
            {justAdded ? <FiCheck size={15} /> : <FiShoppingCart size={15} />}
            <span>{!inStock ? 'Unavailable' : justAdded ? 'Added!' : 'Add to Cart'}</span>
          </Button>
          <Button
            as={Link}
            to={`/products/${product._id}`}
            variant="outline-secondary"
            size="sm"
            aria-label="Open full product page"
            onClick={(e) => e.stopPropagation()}
          >
            <FiEye size={15} />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

export default ProductCard;
