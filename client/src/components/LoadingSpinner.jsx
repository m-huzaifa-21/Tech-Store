import { Spinner } from 'react-bootstrap';

function LoadingSpinner({ message = 'Loading...', fullHeight = false }) {
  return (
    <div
      className={`d-flex flex-column align-items-center justify-content-center py-5 ${
        fullHeight ? 'min-vh-50' : ''
      }`}
    >
      <Spinner animation="border" variant="primary" role="status" />
      {message && <p className="text-muted mt-3 mb-0 small">{message}</p>}
    </div>
  );
}

export default LoadingSpinner;
