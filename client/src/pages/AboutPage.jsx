import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FiShield, FiTruck, FiAward, FiHeadphones } from 'react-icons/fi';
import Breadcrumbs from '../components/Breadcrumbs';
import PageTransition from '../components/PageTransition';

function AboutPage() {
  const pillars = [
    {
      icon: FiShield,
      title: '100% Authentic & PTA Approved',
      desc: 'Every smartphone, laptop, and accessory is sourced through authorized distributors with verifiable serial numbers.',
    },
    {
      icon: FiTruck,
      title: 'Nationwide COD Delivery',
      desc: 'Fast Cash on Delivery shipping across Lahore, Karachi, Islamabad, Rawalpindi, and 14+ major Pakistani cities.',
    },
    {
      icon: FiAward,
      title: 'Verified Customer Reviews',
      desc: 'Reviews are strictly restricted to verified buyers whose orders have been delivered — zero fake ratings.',
    },
    {
      icon: FiHeadphones,
      title: 'Dedicated Tech Specialists',
      desc: 'Need help comparing M4 MacBooks or 4K monitors? Our Lahore-based support team is here 6 days a week.',
    },
  ];

  return (
    <PageTransition>
      <Container className="py-4">
        <Breadcrumbs items={[{ label: 'About Us' }]} />

        <div className="ts-page-banner">
          <h1 className="h2 fw-bold mb-2">Built for Tech Enthusiasts Across Pakistan</h1>
          <p className="text-light opacity-75 mb-4" style={{ maxWidth: 660 }}>
            TechStore delivers genuine flagship electronics with transparent PKR pricing,
            real-time inventory accuracy, and dependable Cash on Delivery right to your doorstep.
          </p>
          <Button as={Link} to="/products" variant="light" className="fw-semibold">
            Explore Catalog
          </Button>
        </div>

        <Row className="g-4 mb-4">
          {pillars.map(({ icon: Icon, title, desc }) => (
            <Col md={6} lg={3} key={title}>
              <Card className="p-4 h-100 ts-kpi-card">
                <div
                  className="rounded-3 d-inline-flex align-items-center justify-content-center mb-3"
                  style={{ width: 44, height: 44, background: '#eff6ff', color: '#2563eb' }}
                >
                  <Icon size={20} />
                </div>
                <h5 className="h6 fw-bold mb-2">{title}</h5>
                <p className="text-muted small mb-0">{desc}</p>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>
    </PageTransition>
  );
}

export default AboutPage;
