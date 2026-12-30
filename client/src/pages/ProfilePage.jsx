import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Badge, Tabs, Tab } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiTrash2, FiPlus, FiEdit2, FiCheck } from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import Breadcrumbs from '../components/Breadcrumbs';
import PageTransition from '../components/PageTransition';
import { PAKISTAN_CITIES } from '../utils/pakistanLocations';

function ProfilePage() {
  const { user, setUser, refreshUser } = useAuth();

  const [profileForm, setProfileForm] = useState({ name: '', phone: '' });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    address: '',
    city: 'Lahore',
    area: '',
    postalCode: '',
    isDefault: false,
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  const resetAddressForm = () => {
    setEditingAddressId(null);
    setAddressForm({
      label: 'Home',
      fullName: user?.name || '',
      phone: user?.phone || '',
      address: '',
      city: 'Lahore',
      area: '',
      postalCode: '',
      isDefault: false,
    });
  };

  useEffect(() => {
    if (user) {
      setProfileForm({ name: user.name || '', phone: user.phone || '' });
      setAddressForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.put('/users/profile', profileForm);
      setUser(data.user);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setSavingPassword(true);
    try {
      const { data } = await api.put('/users/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success(data.message);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setSavingAddress(true);
    try {
      if (editingAddressId) {
        const { data } = await api.put(`/users/addresses/${editingAddressId}`, addressForm);
        toast.success(data.message);
      } else {
        const { data } = await api.post('/users/addresses', addressForm);
        toast.success(data.message);
      }
      await refreshUser();
      resetAddressForm();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save address');
    } finally {
      setSavingAddress(false);
    }
  };

  const handleStartEditAddress = (addr) => {
    setEditingAddressId(addr._id);
    setAddressForm({
      label: addr.label || 'Home',
      fullName: addr.fullName || '',
      phone: addr.phone || '',
      address: addr.address || '',
      city: addr.city || 'Lahore',
      area: addr.area || '',
      postalCode: addr.postalCode || '',
      isDefault: Boolean(addr.isDefault),
    });
  };

  const handleSetDefaultAddress = async (addressId) => {
    try {
      await api.put(`/users/addresses/${addressId}`, { isDefault: true });
      toast.success('Default delivery address updated');
      await refreshUser();
    } catch {
      toast.error('Failed to update default address');
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      const { data } = await api.delete(`/users/addresses/${addressId}`);
      toast.success(data.message);
      if (editingAddressId === addressId) resetAddressForm();
      await refreshUser();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove address');
    }
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <PageTransition>
      <Container className="py-4">
        <Breadcrumbs items={[{ label: 'My Profile' }]} />
        <Card className="p-3 p-md-4 mb-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div className="d-flex align-items-center gap-3">
              <div className="ts-avatar">{initials}</div>
              <div>
                <h1 className="h4 fw-bold mb-0">{user?.name || 'My Account'}</h1>
                <p className="text-muted small mb-0">
                  {user?.email} &bull;{' '}
                  <Badge bg="light" text="dark" className="border text-capitalize">
                    {user?.role || 'customer'}
                  </Badge>
                </p>
              </div>
            </div>
            <div className="d-flex gap-2">
              <Button as={Link} to="/my-orders" variant="outline-navy" size="sm">
                Order History
              </Button>
              <Button as={Link} to="/wishlist" variant="outline-secondary" size="sm">
                Wishlist
              </Button>
            </div>
          </div>
        </Card>

      <Tabs defaultActiveKey="details" className="mb-4">
        <Tab eventKey="details" title="Profile Details">
          <Row className="g-4">
            <Col lg={6}>
              <Card className="p-4">
                <h5 className="fw-semibold mb-3">Personal Information</h5>
                <Form onSubmit={handleUpdateProfile}>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold">Full Name</Form.Label>
                    <Form.Control
                      required
                      value={profileForm.name}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, name: e.target.value }))
                      }
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold">Email</Form.Label>
                    <Form.Control value={user?.email || ''} disabled />
                  </Form.Group>
                  <Form.Group className="mb-4">
                    <Form.Label className="small fw-semibold">Phone Number</Form.Label>
                    <Form.Control
                      required
                      placeholder="+92 300 1234567"
                      value={profileForm.phone}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, phone: e.target.value }))
                      }
                    />
                  </Form.Group>
                  <Button type="submit" variant="primary" disabled={savingProfile}>
                    {savingProfile ? 'Saving...' : 'Save Changes'}
                  </Button>
                </Form>
              </Card>
            </Col>

            <Col lg={6}>
              <Card className="p-4">
                <h5 className="fw-semibold mb-3">Change Password</h5>
                <Form onSubmit={handleChangePassword}>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold">Current Password</Form.Label>
                    <Form.Control
                      type="password"
                      required
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
                      }
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold">New Password</Form.Label>
                    <Form.Control
                      type="password"
                      required
                      minLength={6}
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))
                      }
                    />
                  </Form.Group>
                  <Form.Group className="mb-4">
                    <Form.Label className="small fw-semibold">Confirm New Password</Form.Label>
                    <Form.Control
                      type="password"
                      required
                      minLength={6}
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))
                      }
                    />
                  </Form.Group>
                  <Button type="submit" variant="navy" disabled={savingPassword}>
                    {savingPassword ? 'Updating...' : 'Update Password'}
                  </Button>
                </Form>
              </Card>
            </Col>
          </Row>
        </Tab>

        <Tab eventKey="addresses" title={`Delivery Addresses (${user?.addresses?.length || 0})`}>
          <Row className="g-4">
            <Col lg={7}>
              <Row className="g-3">
                {(user?.addresses || []).length === 0 ? (
                  <Col>
                    <Card className="p-4 text-muted text-center">
                      No saved delivery addresses yet. Add one using the form.
                    </Card>
                  </Col>
                ) : (
                  user.addresses.map((addr) => (
                    <Col md={6} key={addr._id}>
                      <Card
                        className={`p-3 h-100 ${
                          editingAddressId === addr._id ? 'border-primary border-2' : ''
                        }`}
                      >
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div>
                            <span className="fw-semibold">{addr.label}</span>
                            {addr.isDefault && (
                              <Badge bg="primary" className="ms-2">
                                Default
                              </Badge>
                            )}
                          </div>
                          <div className="d-inline-flex gap-1">
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => handleStartEditAddress(addr)}
                              aria-label="Edit address"
                            >
                              <FiEdit2 size={13} />
                            </Button>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => handleDeleteAddress(addr._id)}
                              aria-label="Delete address"
                            >
                              <FiTrash2 size={13} />
                            </Button>
                          </div>
                        </div>
                        <div className="small text-dark fw-medium">{addr.fullName}</div>
                        <div className="small text-muted">{addr.phone}</div>
                        <div className="small text-muted mt-1 flex-grow-1">
                          {addr.address}
                          {addr.area ? `, ${addr.area}` : ''}, {addr.city} {addr.postalCode}
                        </div>
                        {!addr.isDefault && (
                          <div className="mt-2 pt-2 border-top">
                            <Button
                              variant="link"
                              size="sm"
                              className="p-0 small text-decoration-none d-inline-flex align-items-center gap-1"
                              onClick={() => handleSetDefaultAddress(addr._id)}
                            >
                              <FiCheck size={13} /> Set as Default
                            </Button>
                          </div>
                        )}
                      </Card>
                    </Col>
                  ))
                )}
              </Row>
            </Col>

            <Col lg={5}>
              <Card className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-semibold mb-0 d-flex align-items-center gap-2">
                    {editingAddressId ? <FiEdit2 size={16} /> : <FiPlus size={18} />}
                    {editingAddressId ? 'Edit Delivery Address' : 'Add Delivery Address'}
                  </h5>
                  {editingAddressId && (
                    <Button variant="link" size="sm" className="p-0" onClick={resetAddressForm}>
                      Cancel Edit
                    </Button>
                  )}
                </div>
                <Form onSubmit={handleSaveAddress}>
                  <Row className="g-2 mb-2">
                    <Col sm={6}>
                      <Form.Label className="small fw-semibold">Label</Form.Label>
                      <Form.Control
                        value={addressForm.label}
                        onChange={(e) =>
                          setAddressForm((p) => ({ ...p, label: e.target.value }))
                        }
                        placeholder="Home / Office"
                      />
                    </Col>
                    <Col sm={6}>
                      <Form.Label className="small fw-semibold">Full Name</Form.Label>
                      <Form.Control
                        required
                        value={addressForm.fullName}
                        onChange={(e) =>
                          setAddressForm((p) => ({ ...p, fullName: e.target.value }))
                        }
                      />
                    </Col>
                  </Row>
                  <Form.Group className="mb-2">
                    <Form.Label className="small fw-semibold">Mobile Number (Pakistan)</Form.Label>
                    <Form.Control
                      required
                      placeholder="+92 300 1234567"
                      value={addressForm.phone}
                      onChange={(e) =>
                        setAddressForm((p) => ({ ...p, phone: e.target.value }))
                      }
                    />
                  </Form.Group>
                  <Form.Group className="mb-2">
                    <Form.Label className="small fw-semibold">Street Address</Form.Label>
                    <Form.Control
                      required
                      placeholder="House / Flat #, Street #, Block"
                      value={addressForm.address}
                      onChange={(e) =>
                        setAddressForm((p) => ({ ...p, address: e.target.value }))
                      }
                    />
                  </Form.Group>
                  <Row className="g-2 mb-3">
                    <Col sm={4}>
                      <Form.Label className="small fw-semibold">City</Form.Label>
                      <Form.Select
                        required
                        value={addressForm.city}
                        onChange={(e) =>
                          setAddressForm((p) => ({ ...p, city: e.target.value }))
                        }
                      >
                        {PAKISTAN_CITIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </Form.Select>
                    </Col>
                    <Col sm={4}>
                      <Form.Label className="small fw-semibold">Area / Phase</Form.Label>
                      <Form.Control
                        placeholder="DHA / Gulberg"
                        value={addressForm.area}
                        onChange={(e) =>
                          setAddressForm((p) => ({ ...p, area: e.target.value }))
                        }
                      />
                    </Col>
                    <Col sm={4}>
                      <Form.Label className="small fw-semibold">Postal Code</Form.Label>
                      <Form.Control
                        required
                        placeholder="54660"
                        value={addressForm.postalCode}
                        onChange={(e) =>
                          setAddressForm((p) => ({ ...p, postalCode: e.target.value }))
                        }
                      />
                    </Col>
                  </Row>
                  <Form.Check
                    type="checkbox"
                    label="Set as default delivery address"
                    className="mb-3 small"
                    checked={addressForm.isDefault}
                    onChange={(e) =>
                      setAddressForm((p) => ({ ...p, isDefault: e.target.checked }))
                    }
                  />
                  <Button type="submit" variant="primary" className="w-100" disabled={savingAddress}>
                    {savingAddress
                      ? 'Saving...'
                      : editingAddressId
                      ? 'Update Address'
                      : 'Save Address'}
                  </Button>
                </Form>
              </Card>
            </Col>
          </Row>
        </Tab>
      </Tabs>
      </Container>
    </PageTransition>
  );
}

export default ProfilePage;
