import { useState } from 'react';
import { Container, Card, Form, Button, Alert, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'react-toastify';
import { FiKey, FiArrowLeft } from 'react-icons/fi';
import api from '../services/api';
import PageTransition from '../components/PageTransition';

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
    <PageTransition>
      <Container className="py-5" style={{ maxWidth: 480 }}>
        <Card className="p-4 p-md-5 shadow-sm">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div
              className="rounded-3 d-inline-flex align-items-center justify-content-center"
              style={{ width: 48, height: 48, background: '#eff6ff', color: '#2563eb' }}
            >
              <FiKey size={22} />
            </div>
            <Badge bg="light" text="dark" className="border">
              Step {step === 'request' ? '1 of 2' : '2 of 2'}
            </Badge>
          </div>

          <h1 className="h4 fw-bold mb-1">Reset Your Password</h1>
          <p className="text-muted small mb-4">
            {step === 'request'
              ? 'Enter your account email to generate a secure 15-minute reset token.'
              : 'Enter your reset token and choose a strong new password.'}
          </p>

          {error && <Alert variant="danger" className="small py-2">{error}</Alert>}
          {infoMessage && <Alert variant="info" className="small py-2">{infoMessage}</Alert>}

          <AnimatePresence mode="wait">
            {step === 'request' ? (
              <motion.div
                key="req"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.2 }}
              >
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
                  <Button type="submit" variant="primary" className="w-100 py-2" disabled={submitting}>
                    {submitting ? 'Generating Token...' : 'Request Reset Token'}
                  </Button>
                </Form>
              </motion.div>
            ) : (
              <motion.div
                key="res"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
              >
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
                  <Button type="submit" variant="primary" className="w-100 py-2" disabled={submitting}>
                    {submitting ? 'Resetting...' : 'Reset Password'}
                  </Button>
                </Form>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="text-center mt-4 small">
            <Link to="/login" className="d-inline-flex align-items-center gap-1 fw-medium">
              <FiArrowLeft size={14} /> Back to Sign In
            </Link>
          </div>
        </Card>
      </Container>
    </PageTransition>
  );
}

export default ForgotPasswordPage;
