import { useState } from 'react';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState('request'); // 'request' | 'reset'
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRequestToken = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setInfoMessage(data.message);
      if (data.devResetToken) {
        setToken(data.devResetToken);
      }
      setStep('reset');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to process request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/reset-password', { token, password });
      toast.success(data.message);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Password reset failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="py-5" style={{ maxWidth: 480 }}>
      <Card className="p-4 p-md-5">
        <h1 className="h4 fw-bold mb-1">Reset Your Password</h1>
        <p className="text-muted small mb-4">
          {step === 'request'
            ? 'Enter your account email to generate a secure password reset token.'
            : 'Enter your reset token and choose a new password.'}
        </p>

        {error && <Alert variant="danger">{error}</Alert>}
        {infoMessage && <Alert variant="info" className="small">{infoMessage}</Alert>}

        {step === 'request' ? (
          <Form onSubmit={handleRequestToken}>
            <Form.Group className="mb-4" controlId="forgotEmail">
              <Form.Label className="small fw-semibold">Email Address</Form.Label>
              <Form.Control
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Form.Group>
            <Button type="submit" variant="primary" className="w-100" disabled={submitting}>
              {submitting ? 'Generating Token...' : 'Request Reset Token'}
            </Button>
          </Form>
        ) : (
          <Form onSubmit={handleResetPassword}>
            <Form.Group className="mb-3" controlId="resetToken">
              <Form.Label className="small fw-semibold">Reset Token</Form.Label>
              <Form.Control
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste reset token"
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="newPass">
              <Form.Label className="small fw-semibold">New Password</Form.Label>
              <Form.Control
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Form.Group>
            <Form.Group className="mb-4" controlId="confirmNewPass">
              <Form.Label className="small fw-semibold">Confirm New Password</Form.Label>
              <Form.Control
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </Form.Group>
            <Button type="submit" variant="primary" className="w-100" disabled={submitting}>
              {submitting ? 'Resetting...' : 'Reset Password'}
            </Button>
          </Form>
        )}

        <div className="text-center mt-4 small">
          <Link to="/login">Back to Sign In</Link>
        </div>
      </Card>
    </Container>
  );
}

export default ForgotPasswordPage;
