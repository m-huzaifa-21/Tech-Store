import { Component } from 'react';
import { Container, Card, Button } from 'react-bootstrap';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught an error:', error);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-vh-100 bg-light d-flex align-items-center py-5">
          <Container style={{ maxWidth: 520 }}>
            <Card className="p-4 p-md-5 text-center">
              <h1 className="h3 fw-bold text-danger mb-2">Something went wrong</h1>
              <p className="text-muted small mb-4">
                An unexpected error occurred while rendering this page. Please refresh or return
                to the TechStore homepage.
              </p>
              <div className="d-flex justify-content-center gap-2">
                <Button variant="primary" onClick={() => window.location.assign('/')}>
                  Return Home
                </Button>
                <Button variant="outline-secondary" onClick={() => window.location.reload()}>
                  Reload Page
                </Button>
              </div>
            </Card>
          </Container>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
