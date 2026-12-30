import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

function Rating({ value = 0, numReviews, size = 14 }) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="d-inline-flex align-items-center gap-1">
      <span className="d-inline-flex align-items-center text-warning">
        {stars.map((star) => {
          if (value >= star) {
            return <FaStar key={star} size={size} />;
          }
          if (value >= star - 0.5) {
            return <FaStarHalfAlt key={star} size={size} />;
          }
          return <FaRegStar key={star} size={size} className="text-secondary opacity-50" />;
        })}
      </span>
      {numReviews !== undefined && (
        <span className="text-muted small ms-1">({numReviews})</span>
      )}
    </div>
  );
}

export default Rating;
