import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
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
    <div className="text-center py-5 px-3 bg-white rounded-3 border">
      <div
        className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
        style={{ width: 64, height: 64, backgroundColor: '#eff6ff', color: '#2563eb' }}
      >
        <Icon size={28} />
      </div>
      <h5 className="fw-semibold mb-2">{title}</h5>
      <p className="text-muted mb-4 mx-auto" style={{ maxWidth: 420 }}>
        {message}
      </p>
      {actionLabel && actionTo && (
        <Button as={Link} to={actionTo} variant="primary">
          {actionLabel}
        </Button>
      )}
      {actionLabel && !actionTo && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export default EmptyState;
