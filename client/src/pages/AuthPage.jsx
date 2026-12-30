import { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Alert, InputGroup } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'react-toastify';
import { FiCpu, FiEye, FiEyeOff, FiArrowRight, FiShield, FiTruck } from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';

function AuthPage({ initialMode = 'login' }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [regData, setRegData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  useEffect(() => {
    setMode(initialMode);
    setError('');
  }, [initialMode]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    navigate(nextMode === 'register' ? '/register' : '/login', {
      replace: true,
      state: location.state,
    });
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await login(loginData);
      toast.success(`Welcome back, ${data.user.name}!`);
      if (data.user.role === 'admin' && from === '/') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (regData.password !== regData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        name: regData.name,
        email: regData.email,
        phone: regData.phone,
        password: regData.password,
      });
      toast.success('Account created successfully!');
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  const isRegister = mode === 'register';

  return (
    <Container className="py-5" style={{ maxWidth: 960 }}>
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="ts-auth-shell"
      >
        {/* Mobile Mode Switcher */}
        <div className="d-md-none p-3 bg-light border-bottom d-flex justify-content-center">
          <div className="ts-segment-group w-100">
            <button
              type="button"
              className={`ts-segment-btn flex-grow-1 ${!isRegister ? 'is-active' : ''}`}
              onClick={() => switchMode('login')}
            >
              {!isRegister && (
                <motion.span layoutId="auth-mobile-pill" className="ts-segment-pill" />
              )}
              Sign In
            </button>
            <button
              type="button"
              className={`ts-segment-btn flex-grow-1 ${isRegister ? 'is-active' : ''}`}
              onClick={() => switchMode('register')}
            >
              {isRegister && (
                <motion.span layoutId="auth-mobile-pill" className="ts-segment-pill" />
              )}
              Create Account
            </button>
          </div>
        </div>

        <Row className="g-0 h-100" style={{ minHeight: 560 }}>
          {/* LEFT HALF: Sign In Form */}
          <Col
            md={6}
            className={`p-4 p-lg-5 d-flex flex-column justify-content-center ${
              isRegister ? 'd-none d-md-flex' : ''
            }`}
          >
            <motion.div
              animate={{ opacity: isRegister ? 0.25 : 1, x: isRegister ? -16 : 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="d-flex align-items-center gap-2 mb-3">
                <FiCpu size={22} className="text-primary" />
                <span className="fw-bold fs-5">
                  Tech<span className="text-primary">Store</span>
                </span>
              </div>
              <h1 className="h4 fw-bold mb-1">Welcome Back</h1>
              <p className="text-muted small mb-4">
                Sign in to track your COD orders, manage addresses, and access your wishlist.
              </p>

              {!isRegister && error && <Alert variant="danger" className="py-2 small">{error}</Alert>}

              <Form onSubmit={handleLoginSubmit}>
                <Form.Group className="mb-3" controlId="authLoginEmail">
                  <Form.Label className="small fw-semibold">Email Address</Form.Label>
                  <Form.Control
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={loginData.email}
                    onChange={(e) => setLoginData((p) => ({ ...p, email: e.target.value }))}
                  />
                </Form.Group>

                <Form.Group className="mb-2" controlId="authLoginPassword">
                  <Form.Label className="small fw-semibold">Password</Form.Label>
                  <InputGroup>
                    <Form.Control
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={loginData.password}
                      onChange={(e) => setLoginData((p) => ({ ...p, password: e.target.value }))}
                    />
                    <Button
                      variant="outline-secondary"
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                    </Button>
                  </InputGroup>
                </Form.Group>

                <div className="d-flex justify-content-end mb-4">
                  <Link to="/forgot-password" className="small">
                    Forgot password?
                  </Link>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-100 py-2 d-inline-flex align-items-center justify-content-center gap-2"
                  disabled={submitting}
                >
                  <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
                  <FiArrowRight size={16} />
                </Button>
              </Form>
            </motion.div>
          </Col>

          {/* RIGHT HALF: Register Form */}
          <Col
            md={6}
            className={`p-4 p-lg-5 d-flex flex-column justify-content-center ${
              !isRegister ? 'd-none d-md-flex' : ''
            }`}
          >
            <motion.div
              animate={{ opacity: isRegister ? 1 : 0.25, x: isRegister ? 0 : 16 }}
              transition={{ duration: 0.3 }}
            >
              <h1 className="h4 fw-bold mb-1">Create Account</h1>
              <p className="text-muted small mb-3">
                Join TechStore Pakistan for fast COD checkout and genuine electronics.
              </p>

              {isRegister && error && <Alert variant="danger" className="py-2 small">{error}</Alert>}

              <Form onSubmit={handleRegisterSubmit}>
                <Form.Group className="mb-2" controlId="authRegName">
                  <Form.Label className="small fw-semibold">Full Name</Form.Label>
                  <Form.Control
                    size="sm"
                    required
                    placeholder="e.g. Muhammad Ali"
                    value={regData.name}
                    onChange={(e) => setRegData((p) => ({ ...p, name: e.target.value }))}
                  />
                </Form.Group>

                <Row className="g-2 mb-2">
                  <Col sm={6}>
                    <Form.Label className="small fw-semibold">Email</Form.Label>
                    <Form.Control
                      size="sm"
                      type="email"
                      required
                      placeholder="ali@example.pk"
                      value={regData.email}
                      onChange={(e) => setRegData((p) => ({ ...p, email: e.target.value }))}
                    />
                  </Col>
                  <Col sm={6}>
                    <Form.Label className="small fw-semibold">Mobile (Pakistan)</Form.Label>
                    <Form.Control
                      size="sm"
                      required
                      placeholder="+92 300 1234567"
                      value={regData.phone}
                      onChange={(e) => setRegData((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </Col>
                </Row>

                <Form.Group className="mb-2" controlId="authRegPass">
                  <Form.Label className="small fw-semibold">Password</Form.Label>
                  <Form.Control
                    size="sm"
                    type="password"
                    required
                    autoComplete="new-password"
                    minLength={6}
                    placeholder="Minimum 6 characters"
                    value={regData.password}
                    onChange={(e) => setRegData((p) => ({ ...p, password: e.target.value }))}
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="authRegConfirm">
                  <Form.Label className="small fw-semibold">Confirm Password</Form.Label>
                  <Form.Control
                    size="sm"
                    type="password"
                    required
                    autoComplete="new-password"
                    minLength={6}
                    placeholder="Re-enter password"
                    value={regData.confirmPassword}
                    onChange={(e) =>
                      setRegData((p) => ({ ...p, confirmPassword: e.target.value }))
                    }
                  />
                </Form.Group>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-100 py-2 d-inline-flex align-items-center justify-content-center gap-2"
                  disabled={submitting}
                >
                  <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
                  <FiArrowRight size={16} />
                </Button>
              </Form>
            </motion.div>
          </Col>
        </Row>

        {/* DESKTOP SLIDING OVERLAY PANEL (Motion Spring Physics) */}
        <motion.div
          className="ts-auth-overlay-panel d-none d-md-flex"
          initial={false}
          animate={{ x: isRegister ? '0%' : '100%' }}
          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          style={{ left: 0 }}
        >
          <AnimatePresence mode="wait">
            {isRegister ? (
              <motion.div
                key="overlay-to-login"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22 }}
              >
                <div className="d-inline-flex align-items-center gap-2 mb-3 text-info small fw-semibold">
                  <FiShield size={16} /> SECURE ACCOUNT ACCESS
                </div>
                <h2 className="h3 fw-bold mb-3">Already have a TechStore account?</h2>
                <p className="text-light opacity-75 small mb-4">
                  Sign in to view your Cash on Delivery order timeline, download invoices,
                  and pick up right where you left off.
                </p>
                <Button
                  variant="outline-light"
                  className="px-4 py-2 fw-semibold"
                  onClick={() => switchMode('login')}
                >
                  Sign In Instead
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="overlay-to-register"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22 }}
              >
                <div className="d-inline-flex align-items-center gap-2 mb-3 text-info small fw-semibold">
                  <FiTruck size={16} /> NATIONWIDE COD DELIVERY
                </div>
                <h2 className="h3 fw-bold mb-3">New to TechStore Pakistan?</h2>
                <p className="text-light opacity-75 small mb-4">
                  Create your free account in seconds to save Pakistani delivery addresses,
                  sync your shopping cart across devices, and unlock promo code{' '}
                  <strong>TECH10</strong>.
                </p>
                <Button
                  variant="outline-light"
                  className="px-4 py-2 fw-semibold"
                  onClick={() => switchMode('register')}
                >
                  Create Free Account
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </Container>
  );
}

export default AuthPage;
