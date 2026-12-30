import { motion } from 'motion/react';

function PageTransition({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default PageTransition;
