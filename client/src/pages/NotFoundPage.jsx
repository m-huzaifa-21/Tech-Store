import { Container, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <Container className="py-5 text-center">
      <h1 className="display-1 fw-bold text-primary">404</h1>
      <h2 className="h4 fw-semibold mb-3">Page Not Found</h2>
      <p className="text-muted mb-4">
        The page you are looking for might have been moved or does not exist.
      </p>
      <Button as={Link} to="/" variant="primary">
        Back to Home
      </Button>
    </Container>
  );
}

export default NotFoundPage;
