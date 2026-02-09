import React, { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import api from '../api';

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders', { params: { userId: user?._id } });
      setOrders(res.data.orders);
    } catch (err: any) {
      setMessage(err.response?.data?.error || 'Failed to load orders.');
    }
  };

  const cancelOrder = async (orderId: string) => {
    try {
      await api.post(`/orders/${orderId}/cancel`);
      setMessage('Order cancelled.');
      fetchOrders();
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setMessage(err.response?.data?.error || 'Failed to cancel order.');
    }
  };

  const requestRefund = async (orderId: string) => {
    try {
      const res = await api.post(`/orders/${orderId}/refund`);
      setMessage('Refund processed successfully.');
      fetchOrders();
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setMessage(err.response?.data?.error || 'Failed to process refund.');
    }
  };

  if (!user) return <p style={{ textAlign: 'center', marginTop: 80, color: '#6b7280' }}>Please sign in to view your orders.</p>;

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>My Orders</h1>
        <p style={{ color: '#6b7280' }}>{orders.length} order{orders.length !== 1 ? 's' : ''}</p>
      </div>

      {message && (
        <div style={{ padding: '12px 16px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, color: '#16a34a', fontSize: 14, marginBottom: 20 }}>
          {message}
        </div>
      )}

      {orders.length === 0 ? (
        <p style={{ color: '#9ca3af', textAlign: 'center', marginTop: 40 }}>You haven't placed any orders yet.</p>
      ) : orders.map(order => (
        <div key={order._id} style={{
          padding: 20, border: '1px solid #e5e7eb', borderRadius: 12, marginBottom: 12,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
            <div>
              <p style={{ fontSize: 13, color: '#9ca3af', marginBottom: 4 }}>
                Order #{order._id.slice(-8).toUpperCase()} · {new Date(order.createdAt).toLocaleDateString()}
              </p>
              <span style={{
                fontSize: 12, padding: '3px 12px', borderRadius: 20,
                background: order.status === 'delivered' ? '#dcfce7' : order.status === 'cancelled' || order.status === 'refunded' ? '#fee2e2' : order.status === 'shipped' ? '#dbeafe' : '#f3f4f6',
                color: order.status === 'delivered' ? '#16a34a' : order.status === 'cancelled' || order.status === 'refunded' ? '#dc2626' : order.status === 'shipped' ? '#2563eb' : '#374151',
                textTransform: 'capitalize', fontWeight: 500,
              }}>{order.status}</span>
            </div>
            <p style={{ fontSize: 20, fontWeight: 700 }}>${order.totalPrice?.toFixed(2)}</p>
          </div>

          <div style={{ marginBottom: 12 }}>
            {order.items?.map((item: any, i: number) => (
              <p key={i} style={{ fontSize: 14, color: '#4b5563', padding: '2px 0' }}>
                {item.quantity}× {item.name} — ${(item.price * item.quantity).toFixed(2)}
              </p>
            ))}
          </div>

          {order.couponCode && (
            <p style={{ fontSize: 13, color: '#6b7280' }}>Coupon: {order.couponCode} ({order.discount}% off)</p>
          )}

          {(order.status === 'pending' || order.status === 'processing') && (
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button onClick={() => cancelOrder(order._id)} style={{
                padding: '6px 16px', background: '#fff', color: '#dc2626', border: '1px solid #fecaca',
                borderRadius: 6, fontSize: 13, cursor: 'pointer', fontWeight: 500,
              }}>Cancel Order</button>
            </div>
          )}
          {order.status === 'delivered' && !order.refundRequested && (
            <button onClick={() => requestRefund(order._id)} style={{
              padding: '6px 16px', background: '#fff', color: '#111', border: '1px solid #d1d5db',
              borderRadius: 6, fontSize: 13, cursor: 'pointer', fontWeight: 500, marginTop: 12,
            }}>Request Refund</button>
          )}
        </div>
      ))}
    </div>
  );
}
