import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';

const FeedbackDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewStatus, setReviewStatus] = useState('');
  const [reviewNote, setReviewNote] = useState('');
  const [showReview, setShowReview] = useState(false);
  const [showAction, setShowAction] = useState(false);
  const [actionForm, setActionForm] = useState({ title: '', description: '', assignedTo: '', deadline: '' });
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get(`/feedback/${id}`)
      .then(data => setFeedback(data.feedback))
      .catch(() => navigate('/feedback'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const canReview = ['admin', 'teamlead'].includes(user?.role) && ['new', 'reviewed'].includes(feedback?.status);
  const canConvert = ['admin', 'teamlead'].includes(user?.role) && feedback?.status === 'accepted';

  const handleReview = async () => {
    try {
      const data = await api.put(`/feedback/${id}/review`, { status: reviewStatus, reviewNote });
      setFeedback(data.feedback);
      setShowReview(false);
    } catch (err) {
      alert(err.message);
    }
  };

  const openActionModal = async () => {
    try {
      const data = await api.get('/users?role=member');
      setUsers(data.users || []);
      const leadData = await api.get('/users?role=teamlead');
      setUsers(prev => [...prev, ...(leadData.users || [])]);
    } catch (e) {}
    setActionForm({ title: feedback.title, description: `Action from feedback: ${feedback.description}`, assignedTo: '', deadline: '' });
    setShowAction(true);
  };

  const handleCreateAction = async () => {
    try {
      await api.post('/actions', {
        feedback: id,
        title: actionForm.title,
        description: actionForm.description,
        assignedTo: actionForm.assignedTo || undefined,
        deadline: actionForm.deadline || undefined
      });
      navigate('/actions');
    } catch (err) {
      alert(err.message);
    }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!feedback) return null;

  return (
    <div>
      <Link to="/feedback" className="back-link">&larr; Back to Feedback</Link>
      <div className="detail-header">
        <h2>{feedback.title}</h2>
        <div className="detail-meta">
          <span className={`badge badge-${feedback.status}`}>{feedback.status}</span>
          <span className={`badge badge-${feedback.priority}`}>{feedback.priority}</span>
          <span className="badge" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>{feedback.category}</span>
        </div>
      </div>

      <div className="detail-body">
        <div className="detail-main">
          <div className="card">
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description</h3>
            <p style={{ fontSize: '14px', lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>{feedback.description}</p>
            {feedback.tags?.length > 0 && (
              <div style={{ marginTop: '16px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {feedback.tags.map((tag, i) => (
                  <span key={i} style={{ padding: '2px 10px', background: 'var(--bg-tertiary)', borderRadius: '100px', fontSize: '12px', color: 'var(--text-secondary)' }}>{tag}</span>
                ))}
              </div>
            )}
          </div>

          {feedback.reviewNote && (
            <div className="card" style={{ marginTop: '16px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Review Note</h3>
              <p style={{ fontSize: '14px' }}>{feedback.reviewNote}</p>
            </div>
          )}

          <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
            {canReview && (
              <button className="btn btn-secondary" onClick={() => setShowReview(true)}>Review Feedback</button>
            )}
            {canConvert && (
              <button className="btn btn-primary" onClick={openActionModal}>Convert to Action</button>
            )}
          </div>
        </div>

        <div className="detail-sidebar">
          <div className="card">
            <h3>Details</h3>
            <div className="info-row"><span className="info-label">Submitted by</span><span>{feedback.submittedBy?.name || '—'}</span></div>
            <div className="info-row"><span className="info-label">Reviewed by</span><span>{feedback.reviewedBy?.name || '—'}</span></div>
            <div className="info-row"><span className="info-label">Created</span><span>{formatDate(feedback.createdAt)}</span></div>
            <div className="info-row"><span className="info-label">Updated</span><span>{formatDate(feedback.updatedAt)}</span></div>
          </div>
        </div>
      </div>

      {showReview && (
        <div className="modal-overlay" onClick={() => setShowReview(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Review Feedback</h3>
            <div className="form-group">
              <label>Decision</label>
              <select className="form-control" value={reviewStatus} onChange={e => setReviewStatus(e.target.value)}>
                <option value="">Select...</option>
                <option value="reviewed">Mark as Reviewed</option>
                <option value="accepted">Accept</option>
                <option value="rejected">Reject</option>
              </select>
            </div>
            <div className="form-group">
              <label>Note (optional)</label>
              <textarea className="form-control" value={reviewNote} onChange={e => setReviewNote(e.target.value)} rows={3} placeholder="Add a review note..." />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowReview(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleReview} disabled={!reviewStatus}>Submit Review</button>
            </div>
          </div>
        </div>
      )}

      {showAction && (
        <div className="modal-overlay" onClick={() => setShowAction(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Create Action</h3>
            <div className="form-group">
              <label>Title</label>
              <input className="form-control" value={actionForm.title} onChange={e => setActionForm({ ...actionForm, title: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea className="form-control" value={actionForm.description} onChange={e => setActionForm({ ...actionForm, description: e.target.value })} rows={3} />
            </div>
            <div className="form-group">
              <label>Assign to</label>
              <select className="form-control" value={actionForm.assignedTo} onChange={e => setActionForm({ ...actionForm, assignedTo: e.target.value })}>
                <option value="">Unassigned</option>
                {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.role})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Deadline</label>
              <input type="date" className="form-control" value={actionForm.deadline} onChange={e => setActionForm({ ...actionForm, deadline: e.target.value })} />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowAction(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreateAction}>Create Action</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedbackDetail;
