import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Button, Offcanvas, Dropdown, Badge } from 'react-bootstrap';
import { FiMenu, FiUser, FiExternalLink } from 'react-icons/fi';
import { toast } from 'react-toastify';
import AdminSidebar from '../components/AdminSidebar';
import PageTransition from '../components/PageTransition';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../hooks/useAuth';

const SECTION_TITLES = {
  '/admin/dashboard': 'Executive Overview',
  '/admin/products': 'Products Catalog',
  '/admin/products/add': 'Add New Product',
  '/admin/categories': 'Categories',
  '/admin/orders': 'Order Fulfillment',
  '/admin/users': 'Customers',
  '/admin/inventory': 'Inventory Control',
  '/admin/promotions': 'Promotions & Sales',
  '/admin/coupons': 'Promo Coupons',
  '/admin/reviews': 'Review Moderation',
  '/admin/messages': 'Inbox & Subscribers',
};

function AdminLayout() {
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    toast.info('Logged out');
    navigate('/login');
  };

  const currentTitle = location.pathname.startsWith('/admin/products/edit')
    ? 'Edit Product'
    : SECTION_TITLES[location.pathname] || 'Store Administration';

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
            <div className="d-flex align-items-center gap-2">
              <h1 className="h6 mb-0 fw-bold text-dark">{currentTitle}</h1>
              <Badge bg="light" text="dark" className="border d-none d-md-inline-block fw-normal">
                PKR &bull; COD
              </Badge>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            <ThemeToggle showLabel />

            <Button
              as={Link}
              to="/"
              variant="outline-secondary"
              size="sm"
              className="d-none d-sm-inline-flex align-items-center gap-1"
            >
              <FiExternalLink size={14} />
              <span>Storefront</span>
            </Button>

            <Dropdown align="end">
              <Dropdown.Toggle
                variant="light"
                size="sm"
                className="border d-inline-flex align-items-center gap-2"
              >
                <FiUser size={15} />
                <span className="fw-medium">{user?.name || 'Admin'}</span>
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item as={Link} to="/profile">
                  My Profile
                </Dropdown.Item>
                <Dropdown.Item as={Link} to="/">
                  View Storefront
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
          <PageTransition key={location.pathname}>
            <Outlet />
          </PageTransition>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
