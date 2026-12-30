import { Badge } from 'react-bootstrap';

export const formatCurrency = (amount) => {
  const num = Math.round(Number(amount || 0));
  return `Rs. ${new Intl.NumberFormat('en-PK').format(num)}`;
};

function PriceDisplay({ price, discountPrice, size = 'md' }) {
  const hasDiscount =
    discountPrice !== null &&
    discountPrice !== undefined &&
    Number(discountPrice) > 0 &&
    Number(discountPrice) < Number(price);

  const effectivePrice = hasDiscount ? Number(discountPrice) : Number(price);
  const discountPercent = hasDiscount
    ? Math.round(((Number(price) - Number(discountPrice)) / Number(price)) * 100)
    : 0;

  const sizeClass =
    size === 'lg' ? 'fs-4' : size === 'sm' ? 'fs-6' : 'fs-5';

  return (
    <div className="d-flex align-items-baseline flex-wrap gap-2">
      <span className={`fw-bold text-dark ${sizeClass}`}>
        {formatCurrency(effectivePrice)}
      </span>
      {hasDiscount && (
        <>
          <span className="text-muted text-decoration-line-through small">
            {formatCurrency(price)}
          </span>
          <Badge bg="danger" className="fw-semibold">
            -{discountPercent}%
          </Badge>
        </>
      )}
    </div>
  );
}

export default PriceDisplay;
