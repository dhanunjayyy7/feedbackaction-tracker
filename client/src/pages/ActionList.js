import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

const ActionList = () => {
  const [actions, setActions] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', search: '', page: 1 });

  const fetchActions = () => {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    api.get(`/actions?${params}`)
      .then(data => { setActions(data.actions); setPagination(data.pagination); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(fetchActions, [filters]);

  const handleFilter = (key, value) => setFilters(f => ({ ...f, [key]: value, page: 1 }));

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

  const isOverdue = (a) => a.deadline && new Date(a.deadline) < new Date() && ['open', 'in_progress'].includes(a.status);

  return (
    <div>
      <div className="page-header">
        <h2>Actions</h2>
      </div>

      <div className="filters">
        <input className="form-control" placeholder="Search actions..." value={filters.search} onChange={e => handleFilter('search', e.target.value)} />
        <select className="form-control" value={filters.status} onChange={e => handleFilter('status', e.target.value)}>
          <option value="">All Status</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {loading ? (
        <div className="loading-screen"><div className="spinner" /></div>
      ) : actions.length === 0 ? (
        <div className="empty-state">
          <h3>No actions found</h3>
          <p>Actions are created from accepted feedback.</p>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Source Feedback</th>
                  <th>Assigned To</th>
                  <th>Status</th>
                  <th>Deadline</th>
                </tr>
              </thead>
              <tbody>
                {actions.map(a => (
                  <tr key={a._id}>
                    <td><Link to={`/actions/${a._id}`} className="table-link">{a.title}</Link></td>
                    <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{a.feedback?.title || '—'}</td>
                    <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{a.assignedTo?.name || 'Unassigned'}</td>
                    <td><span className={`badge badge-${a.status}`}>{a.status.replace('_', ' ')}</span></td>
                    <td style={{ fontSize: '13px', color: isOverdue(a) ? 'var(--danger)' : 'var(--text-tertiary)' }}>
                      {formatDate(a.deadline)} {isOverdue(a) && '(overdue)'}
                    </td>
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

export default ActionList;
