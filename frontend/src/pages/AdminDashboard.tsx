import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [usersRes, productsRes, ordersRes] = await Promise.all([
          api.get('/users'),
          api.get('/products'),
          api.get('/orders/all'),
        ]);
        const orders = ordersRes.data || [];
        const revenue = orders.reduce((s: number, o: any) => s + (o.totalPrice || 0), 0);
        setStats({
          totalUsers: (usersRes.data || []).length,
          totalProducts: (productsRes.data || []).length,
          totalOrders: orders.length,
          revenue,
          recentOrders: orders.slice(-5).reverse(),
        });
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to load dashboard.');
      }
    })();
  }, []);

  if (error) return <div style={{ padding: 40, color: '#dc2626' }}>{error}</div>;
  if (!stats) return <div style={{ padding: 40, color: '#9ca3af' }}>Loading...</div>;

  const cards = [
    { label: 'Total Users', value: stats.totalUsers },
    { label: 'Products', value: stats.totalProducts },
    { label: 'Orders', value: stats.totalOrders },
    { label: 'Revenue', value: `$${stats.revenue.toFixed(2)}` },
  ];

  return (
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>Admin Dashboard</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16, marginBottom: 40 }}>
        {cards.map(c => (
          <div key={c.label} style={{
            background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12,
            padding: '24px 20px', textAlign: 'center',
          }}>
            <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 8 }}>{c.label}</p>
            <p style={{ fontSize: 28, fontWeight: 700 }}>{c.value}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
        <Link to="/admin/products" style={{ padding: '10px 24px', background: '#111', color: '#fff', textDecoration: 'none', borderRadius: 8, fontSize: 14, fontWeight: 500 }}>Manage Products</Link>
        <Link to="/admin/users" style={{ padding: '10px 24px', background: '#f3f4f6', color: '#111', textDecoration: 'none', borderRadius: 8, fontSize: 14, fontWeight: 500, border: '1px solid #d1d5db' }}>Manage Users</Link>
      </div>

      <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 16 }}>Recent Orders</h2>
      {stats.recentOrders.length === 0 ? (
        <p style={{ color: '#9ca3af' }}>No orders yet.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>
              <th style={{ padding: '10px 12px' }}>Order ID</th>
              <th style={{ padding: '10px 12px' }}>User</th>
              <th style={{ padding: '10px 12px' }}>Total</th>
              <th style={{ padding: '10px 12px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {stats.recentOrders.map((o: any) => (
              <tr key={o._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontSize: 12 }}>{o._id?.slice(-8)}</td>
                <td style={{ padding: '10px 12px' }}>{o.user?.username || o.user || '—'}</td>
                <td style={{ padding: '10px 12px' }}>${o.totalPrice?.toFixed(2)}</td>
                <td style={{ padding: '10px 12px' }}>
                  <span style={{
                    display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500,
                    background: o.status === 'delivered' ? '#dcfce7' : o.status === 'cancelled' ? '#fee2e2' : '#f3f4f6',
                    color: o.status === 'delivered' ? '#16a34a' : o.status === 'cancelled' ? '#dc2626' : '#374151',
                  }}>{o.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
