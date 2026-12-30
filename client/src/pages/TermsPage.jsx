import { Container, Card } from 'react-bootstrap';
import Breadcrumbs from '../components/Breadcrumbs';

function TermsPage() {
  return (
    <Container className="py-4">
      <Breadcrumbs items={[{ label: 'Terms & Conditions' }]} />
      <Card className="p-4 p-md-5">
        <h1 className="h3 fw-bold mb-3">Terms &amp; Conditions</h1>
        <p className="text-muted">
          By placing an order on TechStore, you agree to provide accurate delivery
          information and complete Cash on Delivery payment upon receipt of your order.
        </p>
        <p className="text-muted mb-0">
          Orders may be cancelled prior to shipment. All product prices and stock
          availability are validated server-side at the time of checkout.
        </p>
      </Card>
    </Container>
  );
}

export default TermsPage;
