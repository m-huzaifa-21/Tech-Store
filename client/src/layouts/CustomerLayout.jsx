import { Outlet, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ScrollToTopButton from '../components/ScrollToTopButton';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';

function CustomerLayout() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.info('You have been logged out');
      navigate('/');
    } catch {
      toast.error('Logout failed');
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar user={user} cartCount={cartCount} onLogout={handleLogout} />
      <main className="flex-grow-1">
        <Outlet />
      </main>
      <Footer />
      <ScrollToTopButton />
    </div>
  );
}

export default CustomerLayout;
