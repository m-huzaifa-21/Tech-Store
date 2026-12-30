import { Container, Card } from 'react-bootstrap';
import Breadcrumbs from '../components/Breadcrumbs';

function AboutPage() {
  return (
    <Container className="py-4">
      <Breadcrumbs items={[{ label: 'About Us' }]} />
      <Card className="p-4 p-md-5">
        <h1 className="h3 fw-bold mb-3">About TechStore</h1>
        <p className="text-muted">
          TechStore is a modern electronics e-commerce platform built to deliver
          authentic smartphones, laptops, gaming hardware, audio gear, and accessories
          with transparent pricing and reliable Cash on Delivery service.
        </p>
        <p className="text-muted mb-0">
          Every product listed on TechStore includes verified technical specifications,
          real-time inventory tracking, and genuine customer reviews from verified buyers.
        </p>
      </Card>
    </Container>
  );
}

export default AboutPage;
