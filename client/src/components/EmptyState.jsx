import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { FiInbox } from 'react-icons/fi';

function EmptyState({
  icon: Icon = FiInbox,
  title = 'Nothing here yet',
  message = 'There are no items to display right now.',
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="text-center py-5 px-4 bg-white rounded-4 border shadow-sm"
    >
      <div
        className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
        style={{
          width: 72,
          height: 72,
          background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
          color: '#2563eb',
        }}
      >
        <Icon size={30} />
      </div>
      <h5 className="fw-bold mb-2 text-dark">{title}</h5>
      <p className="text-muted small mb-4 mx-auto" style={{ maxWidth: 420 }}>
        {message}
      </p>
      {actionLabel && actionTo && (
        <Button as={Link} to={actionTo} variant="primary" className="px-4">
          {actionLabel}
        </Button>
      )}
      {actionLabel && !actionTo && onAction && (
        <Button variant="primary" className="px-4" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </motion.div>
  );
}

export default EmptyState;
