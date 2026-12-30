import { Container, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiCompass } from 'react-icons/fi';
import PageTransition from '../components/PageTransition';

function NotFoundPage() {
  return (
    <PageTransition>
      <Container className="py-5 text-center" style={{ maxWidth: 520 }}>
        <div
          className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
          style={{ width: 80, height: 80, background: '#eff6ff', color: '#2563eb' }}
        >
          <FiCompass size={36} />
        </div>
        <h1 className="display-2 fw-bold text-primary mb-1">404</h1>
        <h2 className="h4 fw-bold mb-2">Page Not Found</h2>
        <p className="text-muted small mb-4">
          The page you&apos;re looking for may have been moved, renamed, or no longer exists.
        </p>
        <div className="d-flex justify-content-center gap-2">
          <Button as={Link} to="/" variant="primary" className="d-inline-flex align-items-center gap-2">
            <FiArrowLeft size={16} /> Back to Home
          </Button>
          <Button as={Link} to="/products" variant="outline-navy">
            Browse Products
          </Button>
        </div>
      </Container>
    </PageTransition>
  );
}

export default NotFoundPage;
