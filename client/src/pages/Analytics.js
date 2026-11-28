import { useState, useEffect } from 'react';
import api from '../api';

const Analytics = () => {
  const [completion, setCompletion] = useState(null);
  const [categories, setCategories] = useState(null);
  const [assignees, setAssignees] = useState(null);
  const [trend, setTrend] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/analytics/completion-over-time?months=6'),
      api.get('/analytics/feedback-by-category'),
      api.get('/analytics/actions-by-assignee'),
      api.get('/analytics/feedback-trend?months=6')
    ])
      .then(([c, cat, a, t]) => {
        setCompletion(c);
        setCategories(cat);
        setAssignees(a);
        setTrend(t);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const monthLabel = (item) => {
    const months = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[item._id.month]} ${item._id.year}`;
  };

  const allMonths = new Set();
  completion?.accepted?.forEach(i => allMonths.add(monthLabel(i)));
  completion?.completed?.forEach(i => allMonths.add(monthLabel(i)));
  const monthList = [...allMonths];

  const getCount = (arr, label) => {
    const item = arr?.find(i => monthLabel(i) === label);
    return item?.count || 0;
  };

  const maxVal = Math.max(
    ...monthList.map(m => Math.max(getCount(completion?.accepted, m), getCount(completion?.completed, m))),
    1
  );

  const catColors = { bug: '#dc2626', feature: '#2563eb', improvement: '#d97706', general: '#71717a' };
  const totalCat = categories?.data?.reduce((sum, c) => sum + c.count, 0) || 1;

  return (
    <div>
      <div className="page-header">
        <h2>Analytics</h2>
      </div>

      <div className="chart-container">
        <h3>Accepted vs Completed Over Time</h3>
        <p style={{ fontSize: '13px', color: 'var(--text-tertiary)', marginBottom: '16px' }}>How many accepted feedback items were completed each month</p>
        {monthList.length === 0 ? (
          <div className="empty-state"><p>No data available yet</p></div>
        ) : (
          <div className="chart-bar-group">
            {monthList.map(m => (
              <div key={m}>
                <div className="chart-bar-row">
                  <div className="chart-bar-label">{m}</div>
                  <div className="chart-bar-track">
                    <div className="chart-bar-fill accepted" style={{ width: `${(getCount(completion?.accepted, m) / maxVal) * 100}%` }}>
                      {getCount(completion?.accepted, m) > 0 && getCount(completion?.accepted, m)}
                    </div>
                  </div>
                </div>
                <div className="chart-bar-row" style={{ marginTop: '2px' }}>
                  <div className="chart-bar-label" style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}></div>
                  <div className="chart-bar-track">
                    <div className="chart-bar-fill completed" style={{ width: `${(getCount(completion?.completed, m) / maxVal) * 100}%` }}>
                      {getCount(completion?.completed, m) > 0 && getCount(completion?.completed, m)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <div style={{ display: 'flex', gap: '16px', marginTop: '12px', paddingLeft: '92px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                <span style={{ width: '12px', height: '12px', borderRadius: '2px', background: 'var(--accent)' }}></span> Accepted
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                <span style={{ width: '12px', height: '12px', borderRadius: '2px', background: 'var(--success)' }}></span> Completed
              </span>
            </div>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div className="chart-container">
          <h3>Feedback by Category</h3>
          {categories?.data?.length > 0 ? (
            <div>
              <div className="chart-stacked" style={{ marginBottom: '12px' }}>
                {categories.data.map(c => (
                  <div key={c._id} style={{ width: `${(c.count / totalCat) * 100}%`, background: catColors[c._id] || '#71717a', minWidth: '20px' }} title={`${c._id}: ${c.count}`} />
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                {categories.data.map(c => (
                  <div key={c._id} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: catColors[c._id] || '#71717a' }}></span>
                    <span style={{ textTransform: 'capitalize' }}>{c._id}</span>
                    <span style={{ color: 'var(--text-tertiary)' }}>({c.count})</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="empty-state"><p>No data</p></div>
          )}
        </div>

        <div className="chart-container">
          <h3>Actions by Assignee</h3>
          {assignees?.data?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {assignees.data.map(a => (
                <div key={a._id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 500 }}>{a.name}</span>
                    <span style={{ color: 'var(--text-tertiary)' }}>{a.completed}/{a.total} done</span>
                  </div>
                  <div className="chart-bar-track" style={{ height: '20px' }}>
                    <div style={{ height: '100%', width: `${a.total > 0 ? (a.completed / a.total) * 100 : 0}%`, background: 'var(--success)', borderRadius: 'var(--radius-sm)', transition: 'width 0.6s ease' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state"><p>No assignments yet</p></div>
          )}
        </div>
      </div>

      {trend?.data?.length > 0 && (
        <div className="chart-container" style={{ marginTop: '24px' }}>
          <h3>Feedback Trend</h3>
          <div className="chart-bar-group">
            {trend.data.map(t => {
              const maxT = Math.max(...trend.data.map(d => d.total), 1);
              return (
                <div key={`${t._id.year}-${t._id.month}`} className="chart-bar-row">
                  <div className="chart-bar-label">{monthLabel(t)}</div>
                  <div className="chart-bar-track">
                    <div style={{ height: '100%', width: `${(t.total / maxT) * 100}%`, background: 'var(--accent)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', paddingLeft: '8px', fontSize: '12px', fontWeight: 600, color: 'white' }}>
                      {t.total}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
