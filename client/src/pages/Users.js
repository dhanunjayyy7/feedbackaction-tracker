import { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../AuthContext';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editUser, setEditUser] = useState(null);
  const { user: currentUser } = useAuth();

  const fetchUsers = () => {
    setLoading(true);
    const params = search ? `?search=${search}` : '';
    api.get(`/users${params}`)
      .then(data => setUsers(data.users))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(fetchUsers, [search]);

  const handleUpdate = async () => {
    try {
      await api.put(`/users/${editUser._id}`, {
        name: editUser.name,
        role: editUser.role,
        department: editUser.department,
        isActive: editUser.isActive
      });
      setEditUser(null);
      fetchUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div>
      <div className="page-header">
        <h2>Users</h2>
      </div>

      <div className="filters">
        <input className="form-control" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="loading-screen"><div className="spinner" /></div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th>Status</th>
                <th>Joined</th>
                {currentUser?.role === 'admin' && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td style={{ fontWeight: 500 }}>{u.name}</td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{u.email}</td>
                  <td><span className="badge" style={{ background: u.role === 'admin' ? 'var(--danger-light)' : u.role === 'teamlead' ? 'var(--warning-light)' : 'var(--bg-tertiary)', color: u.role === 'admin' ? 'var(--danger)' : u.role === 'teamlead' ? 'var(--warning)' : 'var(--text-secondary)' }}>{u.role}</span></td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{u.department || '—'}</td>
                  <td><span className="badge" style={{ background: u.isActive ? 'var(--success-light)' : 'var(--danger-light)', color: u.isActive ? 'var(--success)' : 'var(--danger)' }}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td style={{ color: 'var(--text-tertiary)', fontSize: '13px' }}>{formatDate(u.createdAt)}</td>
                  {currentUser?.role === 'admin' && (
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditUser({ ...u })}>Edit</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editUser && (
        <div className="modal-overlay" onClick={() => setEditUser(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Edit User</h3>
            <div className="form-group">
              <label>Name</label>
              <input className="form-control" value={editUser.name} onChange={e => setEditUser({ ...editUser, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Role</label>
              <select className="form-control" value={editUser.role} onChange={e => setEditUser({ ...editUser, role: e.target.value })}>
                <option value="member">Member</option>
                <option value="teamlead">Team Lead</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="form-group">
              <label>Department</label>
              <input className="form-control" value={editUser.department || ''} onChange={e => setEditUser({ ...editUser, department: e.target.value })} />
            </div>
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="checkbox" checked={editUser.isActive} onChange={e => setEditUser({ ...editUser, isActive: e.target.checked })} />
                Active
              </label>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setEditUser(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleUpdate}>Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
