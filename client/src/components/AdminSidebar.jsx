import { Nav } from 'react-bootstrap';
import { NavLink, Link } from 'react-router-dom';
import {
  FiCpu,
  FiGrid,
  FiBox,
  FiFolder,
  FiShoppingBag,
  FiUsers,
  FiLayers,
  FiTag,
  FiPercent,
  FiStar,
  FiMail,
  FiArrowLeft,
} from 'react-icons/fi';

const ADMIN_NAV_ITEMS = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: FiGrid },
  { label: 'Products', to: '/admin/products', icon: FiBox },
  { label: 'Categories', to: '/admin/categories', icon: FiFolder },
  { label: 'Orders', to: '/admin/orders', icon: FiShoppingBag },
  { label: 'Customers', to: '/admin/users', icon: FiUsers },
  { label: 'Inventory', to: '/admin/inventory', icon: FiLayers },
  { label: 'Promotions', to: '/admin/promotions', icon: FiPercent },
  { label: 'Coupons', to: '/admin/coupons', icon: FiTag },
  { label: 'Reviews', to: '/admin/reviews', icon: FiStar },
  { label: 'Messages', to: '/admin/messages', icon: FiMail },
];

function AdminSidebar({ onNavigate }) {
  return (
    <div className="d-flex flex-column h-100 p-3">
      <Link
        to="/admin/dashboard"
        onClick={onNavigate}
        className="d-flex align-items-center gap-2 text-white text-decoration-none px-2 py-2 mb-4"
      >
        <FiCpu size={24} className="text-primary" />
        <div>
          <div className="fw-bold lh-1 fs-5">
            Tech<span className="text-primary">Store</span>
          </div>
          <small className="text-secondary" style={{ fontSize: '0.7rem' }}>
            ADMIN PANEL
          </small>
        </div>
      </Link>

      <Nav className="flex-column flex-grow-1">
        {ADMIN_NAV_ITEMS.map(({ label, to, icon: Icon }) => (
          <Nav.Link
            key={to}
            as={NavLink}
            to={to}
            onClick={onNavigate}
          >
            <Icon size={18} />
            <span>{label}</span>
          </Nav.Link>
        ))}
      </Nav>

      <div className="pt-3 border-top border-secondary border-opacity-25">
        <Link
          to="/"
          onClick={onNavigate}
          className="nav-link text-secondary d-flex align-items-center gap-2"
        >
          <FiArrowLeft size={16} />
          <span>Back to Storefront</span>
        </Link>
      </div>
    </div>
  );
}

export default AdminSidebar;
