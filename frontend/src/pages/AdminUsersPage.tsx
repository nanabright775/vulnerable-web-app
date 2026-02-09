import React, { useEffect, useState } from 'react';
import api from '../api';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRole, setEditRole] = useState('');

  const load = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data?.users || res.data || []);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load users.');
    }
  };

  useEffect(() => { load(); }, []);

  const handleRoleChange = async (id: string) => {
    try {
      await api.put(`/users/${id}`, { role: editRole });
      setEditingId(null);
      load();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Update failed.');
    }
  };

  const deleteUser = async (id: string) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      load();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Delete failed.');
    }
  };

  if (error) return <div style={{ padding: 40, color: '#dc2626' }}>{error}</div>;

  return (
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>User Management</h1>

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead>
          <tr style={{ textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>
            <th style={{ padding: '10px 12px' }}>Username</th>
            <th style={{ padding: '10px 12px' }}>Email</th>
            <th style={{ padding: '10px 12px' }}>Role</th>
            <th style={{ padding: '10px 12px' }}>Created</th>
            <th style={{ padding: '10px 12px', textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
              <td style={{ padding: '10px 12px', fontWeight: 500 }}>{u.username}</td>
              <td style={{ padding: '10px 12px', color: '#6b7280' }}>{u.email}</td>
              <td style={{ padding: '10px 12px' }}>
                {editingId === u._id ? (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <select value={editRole} onChange={e => setEditRole(e.target.value)}
                      style={{ padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 13 }}>
                      <option value="customer">customer</option>
                      <option value="admin">admin</option>
                      <option value="superadmin">superadmin</option>
                    </select>
                    <button onClick={() => handleRoleChange(u._id)} style={{ padding: '4px 12px', background: '#111', color: '#fff', border: 'none', borderRadius: 6, fontSize: 12, cursor: 'pointer' }}>Save</button>
                    <button onClick={() => setEditingId(null)} style={{ padding: '4px 12px', background: '#f3f4f6', border: 'none', borderRadius: 6, fontSize: 12, cursor: 'pointer' }}>Cancel</button>
                  </div>
                ) : (
                  <span style={{
                    display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500,
                    background: u.role === 'superadmin' ? '#fef3c7' : u.role === 'admin' ? '#dbeafe' : '#f3f4f6',
                    color: u.role === 'superadmin' ? '#92400e' : u.role === 'admin' ? '#1e40af' : '#374151',
                  }}>{u.role}</span>
                )}
              </td>
              <td style={{ padding: '10px 12px', color: '#9ca3af', fontSize: 13 }}>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</td>
              <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                <button onClick={() => { setEditingId(u._id); setEditRole(u.role); }} style={{ marginRight: 8, padding: '4px 12px', background: '#f3f4f6', border: 'none', borderRadius: 6, fontSize: 12, cursor: 'pointer' }}>Edit</button>
                <button onClick={() => deleteUser(u._id)} style={{ padding: '4px 12px', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: 6, fontSize: 12, cursor: 'pointer' }}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
