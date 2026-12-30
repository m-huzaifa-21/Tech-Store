import { useState } from "react";
import { Container, Row, Col, Card, Form, Button } from "react-bootstrap";
import { toast } from "react-toastify";
import { FiMapPin, FiPhone, FiMail, FiClock, FiSend } from "react-icons/fi";
import api from "../services/api";
import Breadcrumbs from "../components/Breadcrumbs";
import { useAuth } from "../hooks/useAuth";

function ContactPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post("/contact", form);
      toast.success(data.message);
      setForm((p) => ({ ...p, subject: "", message: "" }));
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to send message");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="py-4">
      <Breadcrumbs items={[{ label: "Contact Us" }]} />
      <h1 className="h3 fw-bold mb-4">Contact TechStore Support</h1>

      <Row className="g-4">
        <Col lg={5}>
          <Card className="p-4 h-100">
            <h5 className="fw-bold mb-3">Get in Touch</h5>
            <p className="text-muted small mb-4">
              Need help choosing electronics, checking PTA approval, or tracking
              a Cash on Delivery order across Pakistan? Our team is here to
              help.
            </p>
            <div className="d-flex flex-column gap-3 small">
              <div className="d-flex align-items-start gap-3">
                <FiMapPin
                  size={18}
                  className="text-primary mt-1 flex-shrink-0"
                />
                <div>
                  <div className="fw-semibold">
                    Flagship Store &amp; Head Office
                  </div>
                  <div className="text-muted">Karahi, Pakistan</div>
                </div>
              </div>
              <div className="d-flex align-items-start gap-3">
                <FiPhone
                  size={18}
                  className="text-primary mt-1 flex-shrink-0"
                />
                <div>
                  <div className="fw-semibold">Customer Helpline</div>
                  <div className="text-muted">+92 42 111-832-478</div>
                </div>
              </div>
              <div className="d-flex align-items-start gap-3">
                <FiMail size={18} className="text-primary mt-1 flex-shrink-0" />
                <div>
                  <div className="fw-semibold">Email Support</div>
                  <div className="text-muted">support@techstore.pk</div>
                </div>
              </div>
              <div className="d-flex align-items-start gap-3">
                <FiClock
                  size={18}
                  className="text-primary mt-1 flex-shrink-0"
                />
                <div>
                  <div className="fw-semibold">Business Hours</div>
                  <div className="text-muted">
                    Mon – Sat: 10:00 AM – 8:00 PM (PKT)
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </Col>

        <Col lg={7}>
          <Card className="p-4">
            <h5 className="fw-bold mb-3">Send Us a Message</h5>
            <Form onSubmit={handleSubmit}>
              <Row className="g-3">
                <Col md={6}>
                  <Form.Label className="small fw-semibold">
                    Full Name *
                  </Form.Label>
                  <Form.Control
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, name: e.target.value }))
                    }
                  />
                </Col>
                <Col md={6}>
                  <Form.Label className="small fw-semibold">
                    Email Address *
                  </Form.Label>
                  <Form.Control
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, email: e.target.value }))
                    }
                  />
                </Col>
                <Col md={6}>
                  <Form.Label className="small fw-semibold">
                    Phone (Optional)
                  </Form.Label>
                  <Form.Control
                    placeholder="+92 300 1234567"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, phone: e.target.value }))
                    }
                  />
                </Col>
                <Col md={6}>
                  <Form.Label className="small fw-semibold">
                    Subject *
                  </Form.Label>
                  <Form.Control
                    required
                    placeholder="Order inquiry, warranty claim, etc."
                    value={form.subject}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, subject: e.target.value }))
                    }
                  />
                </Col>
                <Col xs={12}>
                  <Form.Label className="small fw-semibold">
                    Message *
                  </Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    required
                    minLength={10}
                    placeholder="Tell us how we can help..."
                    value={form.message}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, message: e.target.value }))
                    }
                  />
                </Col>
                <Col xs={12}>
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={submitting}
                    className="d-inline-flex align-items-center gap-2"
                  >
                    <FiSend size={15} />
                    <span>{submitting ? "Sending..." : "Submit Message"}</span>
                  </Button>
                </Col>
              </Row>
            </Form>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default ContactPage;
