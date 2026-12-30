import { Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FiCpu } from 'react-icons/fi';

function CategoryCard({ category }) {
  return (
    <Card
      as={Link}
      to={`/products?category=${category.slug}`}
      className="ts-category-card text-decoration-none text-dark h-100"
    >
      <Card.Body className="d-flex flex-column align-items-center text-center p-3">
        {category.image ? (
          <img
            src={category.image}
            alt={category.name}
            className="rounded-3 mb-3"
            style={{ width: 64, height: 64, objectFit: 'cover' }}
            loading="lazy"
          />
        ) : (
          <div
            className="rounded-3 mb-3 d-flex align-items-center justify-content-center"
            style={{
              width: 56,
              height: 56,
              backgroundColor: '#eff6ff',
              color: '#2563eb',
            }}
          >
            <FiCpu size={24} />
          </div>
        )}
        <h6 className="fw-semibold mb-1">{category.name}</h6>
        {category.description && (
          <p className="text-muted small mb-0 text-truncate w-100">
            {category.description}
          </p>
        )}
      </Card.Body>
    </Card>
  );
}

export default CategoryCard;
