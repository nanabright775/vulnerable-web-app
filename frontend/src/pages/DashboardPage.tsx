import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';

export default function DashboardPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      api.get('/orders', { params: { userId: user._id } })
        .then(res => setOrders(res.data.orders?.slice(0, 5) || []))
        .catch(() => {});
    }
  }, [user]);

  if (!user) return (
    <div style={{ textAlign: 'center', marginTop: 80 }}>
      <h2 style={{ marginBottom: 12 }}>Sign in to view your dashboard</h2>
      <Link to="/login" style={{ color: '#111', fontWeight: 600 }}>Go to Sign In</Link>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Dashboard</h1>
        <p style={{ color: '#6b7280' }}>Welcome back, {user.username}.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 40 }}>
        <div style={{ padding: 24, background: '#f9fafb', borderRadius: 12, border: '1px solid #e5e7eb' }}>
          <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 4 }}>Account Balance</p>
          <p style={{ fontSize: 28, fontWeight: 700 }}>${user.balance?.toFixed(2)}</p>
        </div>
        <div style={{ padding: 24, background: '#f9fafb', borderRadius: 12, border: '1px solid #e5e7eb' }}>
          <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 4 }}>Total Orders</p>
          <p style={{ fontSize: 28, fontWeight: 700 }}>{orders.length}</p>
        </div>
        <div style={{ padding: 24, background: '#f9fafb', borderRadius: 12, border: '1px solid #e5e7eb' }}>
          <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 4 }}>Email</p>
          <p style={{ fontSize: 16, fontWeight: 500, wordBreak: 'break-all' }}>{user.email}</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 40 }}>
        <Link to="/profile" style={{
          padding: '10px 24px', background: '#fff', color: '#111', border: '1px solid #d1d5db',
          borderRadius: 8, fontSize: 14, fontWeight: 500, textDecoration: 'none',
        }}>Edit Profile</Link>
        <Link to="/orders" style={{
          padding: '10px 24px', background: '#fff', color: '#111', border: '1px solid #d1d5db',
          borderRadius: 8, fontSize: 14, fontWeight: 500, textDecoration: 'none',
        }}>View All Orders</Link>
        <Link to="/products" style={{
          padding: '10px 24px', background: '#111', color: '#fff', border: 'none',
          borderRadius: 8, fontSize: 14, fontWeight: 500, textDecoration: 'none',
        }}>Browse Products</Link>
      </div>

      {(user.role === 'admin' || user.role === 'superadmin') && (
        <div style={{ padding: 24, background: '#f9fafb', borderRadius: 12, border: '1px solid #e5e7eb', marginBottom: 40 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Administration</h2>
          <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 16 }}>Manage your store</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/admin" style={{
              padding: '10px 24px', background: '#111', color: '#fff', border: 'none',
              borderRadius: 8, fontSize: 14, fontWeight: 500, textDecoration: 'none',
            }}>Dashboard</Link>
            <Link to="/admin/products" style={{
              padding: '10px 24px', background: '#fff', color: '#111', border: '1px solid #d1d5db',
              borderRadius: 8, fontSize: 14, fontWeight: 500, textDecoration: 'none',
            }}>Manage Products</Link>
            <Link to="/admin/users" style={{
              padding: '10px 24px', background: '#fff', color: '#111', border: '1px solid #d1d5db',
              borderRadius: 8, fontSize: 14, fontWeight: 500, textDecoration: 'none',
            }}>Manage Users</Link>
          </div>
        </div>
      )}

      {orders.length > 0 && (
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Recent Orders</h2>
          {orders.map(order => (
            <div key={order._id} style={{
              padding: 16, border: '1px solid #e5e7eb', borderRadius: 10, marginBottom: 10,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <div>
                <p style={{ fontWeight: 500, fontSize: 14 }}>
                  {order.items?.map((i: any) => i.name).join(', ')}
                </p>
                <p style={{ fontSize: 13, color: '#9ca3af' }}>
                  {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontWeight: 700 }}>${order.totalPrice?.toFixed(2)}</p>
                <span style={{
                  fontSize: 12, padding: '2px 10px', borderRadius: 20,
                  background: order.status === 'delivered' ? '#dcfce7' : order.status === 'cancelled' ? '#fee2e2' : '#f3f4f6',
                  color: order.status === 'delivered' ? '#16a34a' : order.status === 'cancelled' ? '#dc2626' : '#374151',
                  textTransform: 'capitalize',
                }}>{order.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
