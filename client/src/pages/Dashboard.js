import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/summary')
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!data) return <div className="empty-state"><h3>Unable to load dashboard</h3></div>;

  const feedbackStats = data.feedbackByStatus || {};
  const actionStats = data.actionsByStatus || {};

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard</h2>
        <Link to="/feedback/new" className="btn btn-primary">New Feedback</Link>
      </div>

      <div className="card-grid">
        <div className="stat-card">
          <div className="stat-label">Total Feedback</div>
          <div className="stat-value">{data.totalFeedback}</div>
          <div className="stat-sub">{feedbackStats.new || 0} new</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Actions</div>
          <div className="stat-value">{data.totalActions}</div>
          <div className="stat-sub">{actionStats.in_progress || 0} in progress</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completion Rate</div>
          <div className="stat-value">{data.completionRate}%</div>
          <div className="stat-sub">actions completed</div>
        </div>
        <div className="stat-card">
          <div className="stat-label" style={{ color: data.overdueActions > 0 ? 'var(--danger)' : undefined }}>Overdue</div>
          <div className="stat-value" style={{ color: data.overdueActions > 0 ? 'var(--danger)' : undefined }}>{data.overdueActions}</div>
          <div className="stat-sub">past deadline</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div className="card">
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Recent Feedback</h3>
          {data.recentFeedback?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {data.recentFeedback.map(f => (
                <Link key={f._id} to={`/feedback/${f._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 500 }}>{f.title}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>by {f.submittedBy?.name || 'Unknown'}</div>
                    </div>
                    <span className={`badge badge-${f.status}`}>{f.status}</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty-state"><p>No feedback yet</p></div>
          )}
        </div>

        <div className="card">
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Recent Actions</h3>
          {data.recentActions?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {data.recentActions.map(a => (
                <Link key={a._id} to={`/actions/${a._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 500 }}>{a.title}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                        {a.assignedTo?.name || 'Unassigned'} {a.feedback?.title ? `· ${a.feedback.title}` : ''}
                      </div>
                    </div>
                    <span className={`badge badge-${a.status}`}>{a.status.replace('_', ' ')}</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty-state"><p>No actions yet</p></div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
