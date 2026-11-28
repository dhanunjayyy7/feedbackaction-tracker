import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

const FeedbackList = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', category: '', priority: '', search: '', page: 1 });

  const fetchFeedbacks = () => {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    api.get(`/feedback?${params}`)
      .then(data => { setFeedbacks(data.feedbacks); setPagination(data.pagination); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(fetchFeedbacks, [filters]);

  const handleFilter = (key, value) => setFilters(f => ({ ...f, [key]: value, page: 1 }));

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div>
      <div className="page-header">
        <h2>Feedback</h2>
        <Link to="/feedback/new" className="btn btn-primary">New Feedback</Link>
      </div>

      <div className="filters">
        <input className="form-control" placeholder="Search feedback..." value={filters.search} onChange={e => handleFilter('search', e.target.value)} />
        <select className="form-control" value={filters.status} onChange={e => handleFilter('status', e.target.value)}>
          <option value="">All Status</option>
          <option value="new">New</option>
          <option value="reviewed">Reviewed</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
          <option value="converted">Converted</option>
        </select>
        <select className="form-control" value={filters.category} onChange={e => handleFilter('category', e.target.value)}>
          <option value="">All Categories</option>
          <option value="bug">Bug</option>
          <option value="feature">Feature</option>
          <option value="improvement">Improvement</option>
          <option value="general">General</option>
        </select>
        <select className="form-control" value={filters.priority} onChange={e => handleFilter('priority', e.target.value)}>
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
      </div>

      {loading ? (
        <div className="loading-screen"><div className="spinner" /></div>
      ) : feedbacks.length === 0 ? (
        <div className="empty-state">
          <h3>No feedback found</h3>
          <p>Submit your first feedback to get started.</p>
          <Link to="/feedback/new" className="btn btn-primary">New Feedback</Link>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Submitted By</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {feedbacks.map(f => (
                  <tr key={f._id}>
                    <td><Link to={`/feedback/${f._id}`} className="table-link">{f.title}</Link></td>
                    <td><span className="badge" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>{f.category}</span></td>
                    <td><span className={`badge badge-${f.priority}`}>{f.priority}</span></td>
                    <td><span className={`badge badge-${f.status}`}>{f.status}</span></td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{f.submittedBy?.name || 'Unknown'}</td>
                    <td style={{ color: 'var(--text-tertiary)', fontSize: '13px' }}>{formatDate(f.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination.pages > 1 && (
            <div className="pagination">
              <button disabled={filters.page <= 1} onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}>Previous</button>
              <span>Page {pagination.page} of {pagination.pages}</span>
              <button disabled={filters.page >= pagination.pages} onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}>Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default FeedbackList;
