import { useState } from 'react';
import { Navbar as BsNavbar, Nav, Container, Badge, Button, Dropdown } from 'react-bootstrap';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { FiCpu, FiShoppingCart, FiHeart, FiUser } from 'react-icons/fi';
import SearchBar from './SearchBar';
import ThemeToggle from './ThemeToggle';

const CATEGORY_LINKS = [
  { label: 'All Products', to: '/products', slug: '' },
  { label: 'Smartphones', to: '/products?category=smartphones', slug: 'smartphones' },
  { label: 'Laptops', to: '/products?category=laptops', slug: 'laptops' },
  { label: 'Gaming', to: '/products?category=gaming', slug: 'gaming' },
  { label: 'Headphones', to: '/products?category=headphones-earphones', slug: 'headphones-earphones' },
  { label: 'Smart Watches', to: '/products?category=smart-watches', slug: 'smart-watches' },
  { label: 'Tablets', to: '/products?category=tablets', slug: 'tablets' },
  { label: 'Accessories', to: '/products?category=computer-accessories', slug: 'computer-accessories' },
  { label: 'Cameras', to: '/products?category=cameras', slug: 'cameras' },
  { label: 'Monitors', to: '/products?category=monitors', slug: 'monitors' },
  { label: 'Speakers', to: '/products?category=speakers', slug: 'speakers' },
];

function Navbar({ user = null, cartCount = 0, onLogout }) {
  const [hoveredCat, setHoveredCat] = useState(null);
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const activeSlug = location.pathname === '/products' ? params.get('category') || '' : null;

  return (
    <header className="sticky-top ts-site-header">
      {/* Announcement Bar */}
      <div className="ts-announcement-bar">
        <Container className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <span>Cash on Delivery across Pakistan &bull; Free shipping on orders over Rs. 50,000</span>
          <div className="d-none d-md-flex gap-3">
            <Link to="/about" className="text-light opacity-75">
              About Us
            </Link>
            <Link to="/contact" className="text-light opacity-75">
              Support
            </Link>
          </div>
        </Container>
      </div>

      {/* Main Navigation Bar */}
      <BsNavbar expand="lg" className="ts-navbar py-2">
        <Container>
          <BsNavbar.Brand as={Link} to="/" className="ts-brand me-4">
            <motion.span
              whileHover={{ rotate: 12, scale: 1.08 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              className="d-inline-flex"
            >
              <FiCpu className="ts-brand-accent" size={24} />
            </motion.span>
            <span>
              Tech<span className="ts-brand-accent">Store</span>
            </span>
          </BsNavbar.Brand>

          <BsNavbar.Toggle aria-controls="techstore-navbar" />

          <BsNavbar.Collapse id="techstore-navbar">
            <div className="my-2 my-lg-0 mx-lg-auto w-100" style={{ maxWidth: 480 }}>
              <SearchBar />
            </div>

            <Nav className="ms-lg-4 align-items-lg-center gap-2 mt-2 mt-lg-0">
              <div className="d-flex align-items-center">
                <ThemeToggle />
              </div>

              <Nav.Link
                as={NavLink}
                to="/wishlist"
                className="d-inline-flex align-items-center gap-1 text-dark fw-medium"
              >
                <FiHeart size={18} />
                <span className="d-lg-none">Wishlist</span>
              </Nav.Link>

              <Nav.Link
                as={NavLink}
                to="/cart"
                className="d-inline-flex align-items-center gap-1 text-dark fw-medium position-relative"
              >
                <FiShoppingCart size={18} />
                <span className="d-lg-none">Cart</span>
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                  >
                    <Badge bg="primary" pill className="ms-1">
                      {cartCount}
                    </Badge>
                  </motion.span>
                )}
              </Nav.Link>

              {user ? (
                <Dropdown align="end">
                  <Dropdown.Toggle
                    variant="outline-secondary"
                    size="sm"
                    className="d-inline-flex align-items-center gap-2"
                  >
                    <FiUser size={16} />
                    <span>{user.name?.split(' ')[0] || 'Account'}</span>
                  </Dropdown.Toggle>
                  <Dropdown.Menu>
                    <Dropdown.Item as={Link} to="/profile">
                      My Profile
                    </Dropdown.Item>
                    <Dropdown.Item as={Link} to="/my-orders">
                      My Orders
                    </Dropdown.Item>
                    {user.role === 'admin' && (
                      <>
                        <Dropdown.Divider />
                        <Dropdown.Item as={Link} to="/admin/dashboard">
                          Admin Dashboard
                        </Dropdown.Item>
                      </>
                    )}
                    <Dropdown.Divider />
                    <Dropdown.Item onClick={onLogout} className="text-danger">
                      Logout
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown>
              ) : (
                <div className="d-flex gap-2">
                  <Button as={Link} to="/login" variant="outline-navy" size="sm">
                    Login
                  </Button>
                  <Button as={Link} to="/register" variant="primary" size="sm">
                    Register
                  </Button>
                </div>
              )}
            </Nav>
          </BsNavbar.Collapse>
        </Container>
      </BsNavbar>

      {/* Animated Sliding-Pill Category Strip */}
      <div
        className="ts-category-strip d-none d-md-block py-2"
        onMouseLeave={() => setHoveredCat(null)}
      >
        <Container>
          <div className="d-flex align-items-center gap-1">
            {CATEGORY_LINKS.map((cat) => {
              const isActive = activeSlug !== null && activeSlug === cat.slug;
              const isHovered = hoveredCat === cat.label;

              return (
                <Link
                  key={cat.label}
                  to={cat.to}
                  onMouseEnter={() => setHoveredCat(cat.label)}
                  className={`ts-cat-nav-item ${isActive ? 'is-active' : ''}`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="ts-nav-active-pill"
                      className="ts-cat-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  {!isActive && isHovered && (
                    <motion.span
                      layoutId="ts-nav-hover-pill"
                      className="ts-cat-hover-pill"
                      transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                    />
                  )}
                  <span>{cat.label}</span>
                </Link>
              );
            })}
          </div>
        </Container>
      </div>
    </header>
  );
}

export default Navbar;
