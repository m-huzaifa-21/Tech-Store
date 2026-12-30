import { Container, Card } from 'react-bootstrap';
import Breadcrumbs from '../components/Breadcrumbs';
import PageTransition from '../components/PageTransition';

function TermsPage() {
  return (
    <PageTransition>
      <Container className="py-4">
        <Breadcrumbs items={[{ label: 'Terms & Conditions' }]} />
        <div className="ts-page-banner">
          <h1 className="h3 fw-bold mb-1">Terms &amp; Conditions</h1>
          <p className="text-light opacity-75 small mb-0">
            Clear guidelines for ordering, Cash on Delivery, cancellations, and warranty claims
          </p>
        </div>
        <Card className="p-4 p-md-5">
          <h5 className="fw-bold mb-2">1. Ordering &amp; Pricing</h5>
          <p className="text-muted small mb-4">
            All prices on TechStore are listed in Pakistani Rupees (PKR). Product prices,
            promotional coupons, and stock availability are strictly validated server-side at checkout.
          </p>
          <h5 className="fw-bold mb-2">2. Cash on Delivery (COD)</h5>
          <p className="text-muted small mb-4">
            Customers agree to provide accurate delivery contact details and complete Cash on
            Delivery payment in PKR upon receiving their parcel. Orders over Rs. 50,000 qualify
            for free nationwide delivery.
          </p>
          <h5 className="fw-bold mb-2">3. Order Cancellations</h5>
          <p className="text-muted small mb-0">
            Orders in <strong>Pending</strong> or <strong>Confirmed</strong> status may be
            cancelled directly from your My Orders page. Once dispatched, please contact support.
          </p>
        </Card>
      </Container>
    </PageTransition>
  );
}

export default TermsPage;
