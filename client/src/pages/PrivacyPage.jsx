import { Container, Card } from 'react-bootstrap';
import Breadcrumbs from '../components/Breadcrumbs';
import PageTransition from '../components/PageTransition';

function PrivacyPage() {
  return (
    <PageTransition>
      <Container className="py-4">
        <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />
        <div className="ts-page-banner">
          <h1 className="h3 fw-bold mb-1">Privacy Policy</h1>
          <p className="text-light opacity-75 small mb-0">
            How TechStore protects your account credentials, addresses, and order history
          </p>
        </div>
        <Card className="p-4 p-md-5">
          <h5 className="fw-bold mb-2">1. Data We Collect</h5>
          <p className="text-muted small mb-4">
            We collect only the information required to manage your account, deliver Cash on
            Delivery parcels across Pakistan, and provide warranty or customer support.
          </p>
          <h5 className="fw-bold mb-2">2. Security &amp; Authentication</h5>
          <p className="text-muted small mb-4">
            Account passwords are salted and hashed with bcrypt, sessions are secured with
            HTTP-only JWT cookies, and sensitive credentials are never stored in browser localStorage.
          </p>
          <h5 className="fw-bold mb-2">3. Zero Third-Party Data Sales</h5>
          <p className="text-muted small mb-0">
            TechStore never sells or rents your personal information or contact details to third parties.
          </p>
        </Card>
      </Container>
    </PageTransition>
  );
}

export default PrivacyPage;
