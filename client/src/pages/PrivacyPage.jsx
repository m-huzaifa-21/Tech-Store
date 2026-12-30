import { Container, Card } from 'react-bootstrap';
import Breadcrumbs from '../components/Breadcrumbs';

function PrivacyPage() {
  return (
    <Container className="py-4">
      <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />
      <Card className="p-4 p-md-5">
        <h1 className="h3 fw-bold mb-3">Privacy Policy</h1>
        <p className="text-muted">
          TechStore respects your privacy. We collect only the information required to
          manage your account, fulfill your orders, and provide customer support.
        </p>
        <p className="text-muted mb-0">
          Passwords are securely hashed, sessions use HTTP-only cookies, and we never
          sell or share your personal information with third parties.
        </p>
      </Card>
    </Container>
  );
}

export default PrivacyPage;
