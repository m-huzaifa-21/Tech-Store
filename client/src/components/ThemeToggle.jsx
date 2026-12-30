import { Button } from 'react-bootstrap';
import { motion, AnimatePresence } from 'motion/react';
import { FiSun, FiMoon } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';

function ThemeToggle({ showLabel = false }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <Button
      variant={isDark ? 'outline-light' : 'outline-secondary'}
      size="sm"
      onClick={toggleTheme}
      className="d-inline-flex align-items-center justify-content-center gap-1 rounded-pill px-2 py-1"
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isDark ? 'sun' : 'moon'}
          initial={{ rotate: -60, opacity: 0, scale: 0.7 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          exit={{ rotate: 60, opacity: 0, scale: 0.7 }}
          transition={{ duration: 0.18 }}
          className="d-inline-flex align-items-center"
        >
          {isDark ? <FiSun size={15} className="text-warning" /> : <FiMoon size={15} />}
        </motion.span>
      </AnimatePresence>
      {showLabel && <span className="small fw-medium">{isDark ? 'Light' : 'Dark'}</span>}
    </Button>
  );
}

export default ThemeToggle;
