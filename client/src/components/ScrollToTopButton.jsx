import { useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';
import { FiArrowUp } from 'react-icons/fi';

function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <Button
      variant="navy"
      className="ts-scroll-top"
      aria-label="Scroll to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <FiArrowUp size={18} />
    </Button>
  );
}

export default ScrollToTopButton;
