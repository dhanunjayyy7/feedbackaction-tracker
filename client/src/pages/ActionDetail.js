import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api';
const ActionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [action, setAction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState('');
  const [showStatus, setShowStatus] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [outcome, setOutcome] = useState('');

  useEffect(() => {
    api.get(`/actions/${id}`)
      .then(data => setAction(data.action))
      .catch(() => navigate('/actions'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const transitions = {
    open: ['in_progress'],
    in_progress: ['completed', 'open'],
    completed: ['closed', 'in_progress'],
    closed: []
  };

  const handleAddNote = async () => {
    if (!noteText.trim()) return;
    try {
      const data = await api.post(`/actions/${id}/notes`, { content: noteText });
      setAction(prev => ({ ...prev, notes: data.notes }));
      setNoteText('');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleStatusChange = async () => {
    try {
      const data = await api.put(`/actions/${id}/status`, { status: newStatus, outcome: outcome || undefined });
      setAction(prev => ({ ...prev, ...data.action }));
      setShowStatus(false);
      setOutcome('');
    } catch (err) {
      alert(err.message);
    }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
  const formatShort = (d) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!action) return null;

  const available = transitions[action.status] || [];

  return (
    <div>
      <Link to="/actions" className="back-link">&larr; Back to Actions</Link>
      <div className="detail-header">
        <h2>{action.title}</h2>
        <div className="detail-meta">
          <span className={`badge badge-${action.status}`}>{action.status.replace('_', ' ')}</span>
          {action.feedback && <span style={{ fontSize: '13px' }}>from: <Link to={`/feedback/${action.feedback._id}`} style={{ color: 'var(--accent)' }}>{action.feedback.title}</Link></span>}
        </div>
      </div>

      <div className="detail-body">
        <div className="detail-main">
          {action.description && (
            <div className="card">
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description</h3>
              <p style={{ fontSize: '14px', lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>{action.description}</p>
            </div>
          )}

          {action.outcome && (
            <div className="card" style={{ marginTop: '16px', borderLeft: '3px solid var(--success)' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--success)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Outcome</h3>
              <p style={{ fontSize: '14px' }}>{action.outcome}</p>
            </div>
          )}

          {available.length > 0 && (
            <div style={{ marginTop: '16px' }}>
              <button className="btn btn-primary" onClick={() => setShowStatus(true)}>Update Status</button>
            </div>
          )}

          <div className="notes-section">
            <h3>Notes ({action.notes?.length || 0})</h3>
            {action.notes?.map((note, i) => (
              <div key={i} className="note-item">
                <p>{note.content}</p>
                <div className="note-meta">{note.addedBy?.name || 'Unknown'} &middot; {formatDate(note.createdAt)}</div>
              </div>
            ))}
            <div className="note-form">
              <input className="form-control" placeholder="Add a note..." value={noteText} onChange={e => setNoteText(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddNote()} />
              <button className="btn btn-secondary btn-sm" onClick={handleAddNote}>Add</button>
            </div>
          </div>
        </div>

        <div className="detail-sidebar">
          <div className="card">
            <h3>Details</h3>
            <div className="info-row"><span className="info-label">Assigned to</span><span>{action.assignedTo?.name || 'Unassigned'}</span></div>
            <div className="info-row"><span className="info-label">Created by</span><span>{action.createdBy?.name || '—'}</span></div>
            <div className="info-row"><span className="info-label">Deadline</span><span style={{ color: action.deadline && new Date(action.deadline) < new Date() && ['open', 'in_progress'].includes(action.status) ? 'var(--danger)' : undefined }}>{formatShort(action.deadline)}</span></div>
            <div className="info-row"><span className="info-label">Created</span><span>{formatShort(action.createdAt)}</span></div>
            {action.completedAt && <div className="info-row"><span className="info-label">Completed</span><span>{formatShort(action.completedAt)}</span></div>}
          </div>
        </div>
      </div>

      {showStatus && (
        <div className="modal-overlay" onClick={() => setShowStatus(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Update Status</h3>
            <div className="form-group">
              <label>New Status</label>
              <select className="form-control" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                <option value="">Select...</option>
                {available.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
            {(newStatus === 'completed' || newStatus === 'closed') && (
              <div className="form-group">
                <label>Outcome</label>
                <textarea className="form-control" value={outcome} onChange={e => setOutcome(e.target.value)} rows={3} placeholder="Describe the outcome..." />
              </div>
            )}
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowStatus(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleStatusChange} disabled={!newStatus}>Update</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActionDetail;
