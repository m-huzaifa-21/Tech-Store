import { useState } from 'react';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { FiMapPin, FiPhone, FiMail, FiClock, FiSend } from 'react-icons/fi';
import api from '../services/api';
import Breadcrumbs from '../components/Breadcrumbs';
import PageTransition from '../components/PageTransition';
import { useAuth } from '../hooks/useAuth';

function ContactPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/contact', form);
      toast.success(data.message);
      setForm((p) => ({ ...p, subject: '', message: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to send message');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <Container className="py-4">
        <Breadcrumbs items={[{ label: 'Contact Us' }]} />

        <div className="ts-page-banner">
          <h1 className="h3 fw-bold mb-2">Contact TechStore Support</h1>
          <p className="text-light opacity-75 mb-0" style={{ maxWidth: 620 }}>
            Questions about PTA-approved smartphones, warranty coverage, or nationwide Cash on
            Delivery? Reach out to our Lahore support specialists.
          </p>
        </div>

        <Row className="g-4">
          <Col lg={5}>
            <Card className="p-4 h-100">
              <h5 className="fw-bold mb-3">Direct Contact</h5>
              <div className="d-flex flex-column gap-3 small">
                <div className="d-flex align-items-start gap-3 p-3 bg-light rounded-3">
                  <FiMapPin size={18} className="text-primary mt-1 flex-shrink-0" />
                  <div>
                    <div className="fw-semibold text-dark">Flagship Store &amp; Head Office</div>
                    <div className="text-muted">Main Boulevard, Gulberg III, Lahore, Pakistan</div>
                  </div>
                </div>
                <div className="d-flex align-items-start gap-3 p-3 bg-light rounded-3">
                  <FiPhone size={18} className="text-primary mt-1 flex-shrink-0" />
                  <div>
                    <div className="fw-semibold text-dark">Customer Helpline</div>
                    <div className="text-muted">+92 42 111-832-478</div>
                  </div>
                </div>
                <div className="d-flex align-items-start gap-3 p-3 bg-light rounded-3">
                  <FiMail size={18} className="text-primary mt-1 flex-shrink-0" />
                  <div>
                    <div className="fw-semibold text-dark">Email Support</div>
                    <div className="text-muted">support@techstore.pk</div>
                  </div>
                </div>
                <div className="d-flex align-items-start gap-3 p-3 bg-light rounded-3">
                  <FiClock size={18} className="text-primary mt-1 flex-shrink-0" />
                  <div>
                    <div className="fw-semibold text-dark">Business Hours</div>
                    <div className="text-muted">Mon – Sat: 10:00 AM – 8:00 PM (PKT)</div>
                  </div>
                </div>
              </div>
            </Card>
          </Col>

          <Col lg={7}>
            <Card className="p-4 h-100">
              <h5 className="fw-bold mb-3">Send Us a Message</h5>
              <Form onSubmit={handleSubmit}>
                <Row className="g-3">
                  <Col md={6}>
                    <Form.Label className="small fw-semibold">Full Name *</Form.Label>
                    <Form.Control
                      required
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    />
                  </Col>
                  <Col md={6}>
                    <Form.Label className="small fw-semibold">Email Address *</Form.Label>
                    <Form.Control
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    />
                  </Col>
                  <Col md={6}>
                    <Form.Label className="small fw-semibold">Phone (Optional)</Form.Label>
                    <Form.Control
                      placeholder="+92 300 1234567"
                      value={form.phone}
                      onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </Col>
                  <Col md={6}>
                    <Form.Label className="small fw-semibold">Subject *</Form.Label>
                    <Form.Control
                      required
                      placeholder="Order inquiry, warranty claim, etc."
                      value={form.subject}
                      onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                    />
                  </Col>
                  <Col xs={12}>
                    <Form.Label className="small fw-semibold">Message *</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={4}
                      required
                      minLength={10}
                      placeholder="Tell us how we can help..."
                      value={form.message}
                      onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    />
                  </Col>
                  <Col xs={12}>
                    <Button
                      type="submit"
                      variant="primary"
                      className="px-4 d-inline-flex align-items-center gap-2"
                      disabled={submitting}
                    >
                      <FiSend size={15} />
                      <span>{submitting ? 'Sending...' : 'Submit Message'}</span>
                    </Button>
                  </Col>
                </Row>
              </Form>
            </Card>
          </Col>
        </Row>
      </Container>
    </PageTransition>
  );
}

export default ContactPage;
