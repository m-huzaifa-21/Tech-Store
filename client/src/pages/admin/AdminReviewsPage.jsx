import { useEffect, useState, useCallback } from 'react';
import { Card, Table, Form, Button } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { FiTrash2 } from 'react-icons/fi';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import Rating from '../../components/Rating';
import ConfirmModal from '../../components/ConfirmModal';

function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const params = search.trim() ? { search: search.trim() } : {};
      const { data } = await api.get('/admin/reviews', { params });
      setReviews(data.reviews || []);
    } catch {
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/reviews/${deleteTarget._id}`);
      toast.success('Review deleted');
      setDeleteTarget(null);
      fetchReviews();
    } catch {
      toast.error('Failed to delete review');
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="h4 fw-bold mb-1">Review Moderation</h2>
        <p className="text-muted small mb-0">
          Monitor verified customer feedback and remove inappropriate reviews
        </p>
      </div>

      <Card className="p-3 mb-4">
        <Form.Control
          size="sm"
          placeholder="Search reviews by title or comment..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </Card>

      {loading ? (
        <LoadingSpinner />
      ) : reviews.length === 0 ? (
        <Card className="p-5 text-center text-muted">
          No customer reviews submitted yet.
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <Table responsive hover className="mb-0 align-middle small">
            <thead className="bg-light text-muted">
              <tr>
                <th className="ps-3">Product</th>
                <th>Customer</th>
                <th>Rating</th>
                <th>Review</th>
                <th>Date</th>
                <th className="text-end pe-3">Remove</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r._id}>
                  <td className="ps-3 fw-semibold">{r.product?.name || '—'}</td>
                  <td>{r.user?.name || '—'}</td>
                  <td><Rating value={r.rating} size={13} /></td>
                  <td>
                    <div className="fw-semibold">{r.title}</div>
                    <div className="text-muted">{r.comment}</div>
                  </td>
                  <td className="text-muted">
                    {new Date(r.createdAt).toLocaleDateString('en-PK')}
                  </td>
                  <td className="text-end pe-3">
                    <Button variant="outline-danger" size="sm" onClick={() => setDeleteTarget(r)}>
                      <FiTrash2 size={14} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Remove Review"
        message="Remove this customer review and recalculate the product rating?"
        confirmText="Remove"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default AdminReviewsPage;
