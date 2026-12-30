import { useState } from 'react';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../hooks/useAuth';

function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
      });
      toast.success('Account created successfully!');
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="py-5" style={{ maxWidth: 500 }}>
      <Card className="p-4 p-md-5">
        <h1 className="h4 fw-bold mb-1">Create Your Account</h1>
        <p className="text-muted small mb-4">
          Join TechStore to track orders, save delivery addresses, and manage your wishlist.
        </p>

        {error && <Alert variant="danger">{error}</Alert>}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="regName">
            <Form.Label className="small fw-semibold">Full Name</Form.Label>
            <Form.Control
              name="name"
              required
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="regEmail">
            <Form.Label className="small fw-semibold">Email Address</Form.Label>
            <Form.Control
              type="email"
              name="email"
              required
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="regPhone">
            <Form.Label className="small fw-semibold">Phone Number</Form.Label>
            <Form.Control
              name="phone"
              required
              placeholder="+1 555 010 2030"
              value={formData.phone}
              onChange={handleChange}
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="regPassword">
            <Form.Label className="small fw-semibold">Password</Form.Label>
            <Form.Control
              type="password"
              name="password"
              required
              minLength={6}
              placeholder="At least 6 characters"
              value={formData.password}
              onChange={handleChange}
            />
          </Form.Group>

          <Form.Group className="mb-4" controlId="regConfirmPassword">
            <Form.Label className="small fw-semibold">Confirm Password</Form.Label>
            <Form.Control
              type="password"
              name="confirmPassword"
              required
              minLength={6}
              placeholder="Re-enter your password"
              value={formData.confirmPassword}
              onChange={handleChange}
            />
          </Form.Group>

          <Button
            type="submit"
            variant="primary"
            className="w-100 py-2"
            disabled={submitting}
          >
            {submitting ? 'Creating Account...' : 'Register'}
          </Button>
        </Form>

        <div className="text-center mt-4 small text-muted">
          Already have an account?{' '}
          <Link to="/login" className="fw-semibold">
            Sign in
          </Link>
        </div>
      </Card>
    </Container>
  );
}

export default RegisterPage;
