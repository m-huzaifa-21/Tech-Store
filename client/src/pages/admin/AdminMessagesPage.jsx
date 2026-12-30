import { useEffect, useState } from 'react';
import { Card, Table, Badge, Button, Tabs, Tab, Form } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { FiTrash2, FiDownload } from 'react-icons/fi';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConfirmModal from '../../components/ConfirmModal';

const STATUS_BADGE = {
  New: 'primary',
  Read: 'warning',
  Resolved: 'success',
};

function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'message' | 'subscriber', id, label }

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [msgRes, subRes] = await Promise.all([
        api.get('/admin/messages'),
        api.get('/admin/subscribers'),
      ]);
      setMessages(msgRes.data.messages || []);
      setSubscribers(subRes.data.subscribers || []);
    } catch {
      toast.error('Failed to load messages and subscribers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/admin/messages/${id}/status`, { status });
      setMessages((prev) => prev.map((m) => (m._id === id ? { ...m, status } : m)));
      toast.success(`Inquiry marked as ${status}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === 'message') {
        await api.delete(`/admin/messages/${deleteTarget.id}`);
        setMessages((prev) => prev.filter((m) => m._id !== deleteTarget.id));
        toast.success('Inquiry deleted');
      } else {
        await api.delete(`/admin/subscribers/${deleteTarget.id}`);
        setSubscribers((prev) => prev.filter((s) => s._id !== deleteTarget.id));
        toast.success('Subscriber removed');
      }
      setDeleteTarget(null);
    } catch {
      toast.error('Delete failed');
    }
  };

  const handleExportCsv = () => {
    if (subscribers.length === 0) {
      toast.info('No subscribers to export');
      return;
    }
    const rows = [
      ['Email', 'Subscribed Date'],
      ...subscribers.map((s) => [s.email, new Date(s.createdAt).toISOString()]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `techstore-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="mb-4">
        <h2 className="h4 fw-bold mb-1">Inbox &amp; Newsletter Subscribers</h2>
        <p className="text-muted small mb-0">
          Respond to customer support inquiries and export newsletter subscribers
        </p>
      </div>

      <Tabs defaultActiveKey="messages" className="mb-4">
        <Tab eventKey="messages" title={`Contact Inquiries (${messages.length})`}>
          {messages.length === 0 ? (
            <Card className="p-5 text-center text-muted">
              No customer contact inquiries received yet.
            </Card>
          ) : (
            <Card className="overflow-hidden">
              <Table responsive hover className="mb-0 align-middle small">
                <thead className="bg-light text-muted">
                  <tr>
                    <th className="ps-3">Sender</th>
                    <th>Subject &amp; Message</th>
                    <th>Date</th>
                    <th style={{ width: 145 }}>Status</th>
                    <th className="text-end pe-3">Delete</th>
                  </tr>
                </thead>
                <tbody>
                  {messages.map((m) => (
                    <tr key={m._id}>
                      <td className="ps-3">
                        <div className="fw-semibold">{m.name}</div>
                        <div className="text-muted">{m.email}</div>
                        {m.phone && <div className="text-muted">{m.phone}</div>}
                      </td>
                      <td style={{ maxWidth: 380 }}>
                        <div className="fw-semibold mb-1">
                          {m.subject}{' '}
                          <Badge bg={STATUS_BADGE[m.status] || 'secondary'} className="ms-1">
                            {m.status}
                          </Badge>
                        </div>
                        <div className="text-muted">{m.message}</div>
                      </td>
                      <td className="text-muted text-nowrap">
                        {new Date(m.createdAt).toLocaleDateString('en-PK')}
                      </td>
                      <td>
                        <Form.Select
                          size="sm"
                          value={m.status}
                          onChange={(e) => handleStatusChange(m._id, e.target.value)}
                        >
                          <option value="New">New</option>
                          <option value="Read">Read</option>
                          <option value="Resolved">Resolved</option>
                        </Form.Select>
                      </td>
                      <td className="text-end pe-3">
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() =>
                            setDeleteTarget({ type: 'message', id: m._id, label: m.subject })
                          }
                        >
                          <FiTrash2 size={14} />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card>
          )}
        </Tab>

        <Tab eventKey="subscribers" title={`Newsletter Subscribers (${subscribers.length})`}>
          <div className="d-flex justify-content-end mb-3">
            <Button
              variant="outline-navy"
              size="sm"
              className="d-inline-flex align-items-center gap-1"
              onClick={handleExportCsv}
              disabled={subscribers.length === 0}
            >
              <FiDownload size={14} /> Export CSV
            </Button>
          </div>
          {subscribers.length === 0 ? (
            <Card className="p-5 text-center text-muted">
              No newsletter subscribers yet.
            </Card>
          ) : (
            <Card className="overflow-hidden">
              <Table responsive hover className="mb-0 align-middle small">
                <thead className="bg-light text-muted">
                  <tr>
                    <th className="ps-3">Email Address</th>
                    <th>Subscribed On</th>
                    <th className="text-end pe-3">Remove</th>
                  </tr>
                </thead>
                <tbody>
                  {subscribers.map((s) => (
                    <tr key={s._id}>
                      <td className="ps-3 fw-semibold">{s.email}</td>
                      <td className="text-muted">
                        {new Date(s.createdAt).toLocaleString('en-PK', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </td>
                      <td className="text-end pe-3">
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() =>
                            setDeleteTarget({ type: 'subscriber', id: s._id, label: s.email })
                          }
                        >
                          <FiTrash2 size={14} />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card>
          )}
        </Tab>
      </Tabs>

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Confirm Removal"
        message={`Are you sure you want to remove "${deleteTarget?.label}"?`}
        confirmText="Remove"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default AdminMessagesPage;
