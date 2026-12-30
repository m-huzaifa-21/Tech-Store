import { Card, Row, Col } from 'react-bootstrap';

function SkeletonProductGrid({ count = 4 }) {
  return (
    <Row className="g-4">
      {Array.from({ length: count }).map((_, idx) => (
        <Col key={idx} xs={12} sm={6} md={4} lg={3}>
          <Card className="h-100 overflow-hidden">
            <div className="ts-skeleton" style={{ aspectRatio: '4 / 3', borderRadius: 0 }} />
            <Card.Body className="p-3">
              <div className="ts-skeleton mb-2" style={{ height: 12, width: '40%' }} />
              <div className="ts-skeleton mb-2" style={{ height: 18, width: '90%' }} />
              <div className="ts-skeleton mb-3" style={{ height: 14, width: '55%' }} />
              <div className="ts-skeleton mb-3" style={{ height: 22, width: '60%' }} />
              <div className="ts-skeleton" style={{ height: 34, width: '100%' }} />
            </Card.Body>
          </Card>
        </Col>
      ))}
    </Row>
  );
}

export default SkeletonProductGrid;
