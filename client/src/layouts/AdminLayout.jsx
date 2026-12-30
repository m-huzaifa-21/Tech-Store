import { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Button, Offcanvas, Dropdown } from 'react-bootstrap';
import { FiMenu, FiUser, FiExternalLink } from 'react-icons/fi';
import { toast } from 'react-toastify';
import AdminSidebar from '../components/AdminSidebar';
import { useAuth } from '../hooks/useAuth';

function AdminLayout() {
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.info('Logged out');
    navigate('/login');
  };

  return (
    <div className="ts-admin-wrapper">
      {/* Desktop Sidebar */}
      <aside className="ts-admin-sidebar d-none d-lg-flex">
        <AdminSidebar />
      </aside>

      {/* Mobile Offcanvas Sidebar */}
      <Offcanvas
        show={showMobileMenu}
        onHide={() => setShowMobileMenu(false)}
        className="bg-dark text-white"
        style={{ maxWidth: 260 }}
      >
        <Offcanvas.Body className="p-0">
          <AdminSidebar onNavigate={() => setShowMobileMenu(false)} />
        </Offcanvas.Body>
      </Offcanvas>

      {/* Main Content Area */}
      <div className="ts-admin-main">
        <header className="ts-admin-topbar d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-3">
            <Button
              variant="outline-secondary"
              size="sm"
              className="d-lg-none"
              onClick={() => setShowMobileMenu(true)}
              aria-label="Open admin menu"
            >
              <FiMenu size={18} />
            </Button>
            <h1 className="h6 mb-0 fw-semibold text-dark">Store Administration</h1>
          </div>

          <div className="d-flex align-items-center gap-3">
            <Button
              as={Link}
              to="/"
              variant="outline-secondary"
              size="sm"
              className="d-none d-sm-inline-flex align-items-center gap-1"
            >
              <FiExternalLink size={14} />
              <span>View Store</span>
            </Button>

            <Dropdown align="end">
              <Dropdown.Toggle
                variant="light"
                size="sm"
                className="border d-inline-flex align-items-center gap-2"
              >
                <FiUser size={15} />
                <span>{user?.name || 'Admin'}</span>
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item as={Link} to="/profile">
                  Profile
                </Dropdown.Item>
                <Dropdown.Item as={Link} to="/">
                  Storefront
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleLogout} className="text-danger">
                  Logout
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </header>

        <main className="p-3 p-md-4 flex-grow-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
