import React, { useState } from 'react';
import { useAuth } from '../AuthContext';
import api from '../api';
import { Link } from 'react-router-dom';

export default function CartPage() {
  const { user } = useAuth();
  const [cart, setCart] = useState<any[]>(() => {
    try { return JSON.parse(localStorage.getItem('cart') || '[]'); } catch { return []; }
  });
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [cardNumber, setCardNumber] = useState('');
  const [address, setAddress] = useState('');
  const [message, setMessage] = useState('');
  const [couponMessage, setCouponMessage] = useState('');
  const [placing, setPlacing] = useState(false);

  const total = cart.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0);
  const discountedTotal = total * (1 - discount / 100);

  const updateQuantity = (index: number, qty: number) => {
    if (qty < 1) return;
    const newCart = [...cart];
    newCart[index].quantity = qty;
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const removeItem = (index: number) => {
    const newCart = cart.filter((_: any, i: number) => i !== index);
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const validateCoupon = async () => {
    try {
      const res = await api.post('/coupons/validate', { code: couponCode });
      setDiscount(res.data.discountPercent);
      setCouponMessage(`Coupon applied — ${res.data.discountPercent}% off!`);
    } catch (err: any) {
      setCouponMessage(err.response?.data?.error || 'Invalid coupon code.');
      setDiscount(0);
    }
  };

  const checkout = async () => {
    if (!address.trim()) { setMessage('Please enter a shipping address.'); return; }
    if (!cardNumber.trim()) { setMessage('Please enter a payment method.'); return; }
    setPlacing(true);
    try {
      await api.post('/orders', {
        items: cart,
        totalPrice: discountedTotal,
        shippingAddress: address,
        couponCode: couponCode || undefined,
        paymentMethod: 'card',
        cardNumber,
      });
      setMessage('Order placed successfully!');
      setCart([]);
      localStorage.setItem('cart', '[]');
    } catch (err: any) {
      setMessage(err.response?.data?.error || 'Checkout failed.');
    } finally {
      setPlacing(false);
    }
  };

  if (!user) return (
    <div style={{ textAlign: 'center', marginTop: 80 }}>
      <h2 style={{ marginBottom: 12 }}>Sign in to checkout</h2>
      <Link to="/login" style={{ color: '#111', fontWeight: 600 }}>Go to Sign In</Link>
    </div>
  );

  return (
    <div style={{ maxWidth: 640 }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>Shopping Cart</h1>

      {message && (
        <div style={{ padding: '12px 16px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, color: '#16a34a', fontSize: 14, marginBottom: 20 }}>
          {message}
        </div>
      )}

      {cart.length === 0 ? (
        <div style={{ textAlign: 'center', marginTop: 40 }}>
          <p style={{ color: '#9ca3af', marginBottom: 16 }}>Your cart is empty.</p>
          <Link to="/products" style={{ color: '#111', fontWeight: 600, textDecoration: 'none' }}>Continue Shopping</Link>
        </div>
      ) : (
        <>
          {cart.map((item: any, i: number) => (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '16px 0', borderBottom: '1px solid #f3f4f6',
            }}>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600, fontSize: 15 }}>{item.name}</p>
                <p style={{ fontSize: 14, color: '#6b7280' }}>${item.price?.toFixed(2)} each</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #d1d5db', borderRadius: 8 }}>
                  <button onClick={() => updateQuantity(i, item.quantity - 1)} style={{ padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 16 }}>−</button>
                  <span style={{ padding: '6px 8px', fontSize: 14, minWidth: 24, textAlign: 'center' }}>{item.quantity}</span>
                  <button onClick={() => updateQuantity(i, item.quantity + 1)} style={{ padding: '6px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 16 }}>+</button>
                </div>
                <p style={{ fontWeight: 600, minWidth: 70, textAlign: 'right' }}>${(item.price * item.quantity).toFixed(2)}</p>
                <button onClick={() => removeItem(i)} style={{ color: '#9ca3af', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, padding: '0 4px' }}>×</button>
              </div>
            </div>
          ))}

          <div style={{ margin: '24px 0', display: 'flex', gap: 8 }}>
            <input
              placeholder="Coupon code"
              value={couponCode}
              onChange={e => setCouponCode(e.target.value)}
              style={{ flex: 1, padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, outline: 'none' }}
            />
            <button onClick={validateCoupon} style={{
              padding: '10px 20px', background: '#fff', color: '#111', border: '1px solid #d1d5db',
              borderRadius: 8, fontSize: 14, cursor: 'pointer', fontWeight: 500,
            }}>Apply</button>
          </div>
          {couponMessage && <p style={{ fontSize: 13, color: discount > 0 ? '#16a34a' : '#dc2626', marginBottom: 16 }}>{couponMessage}</p>}

          <div style={{ padding: '20px 0', borderTop: '1px solid #e5e7eb', marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ color: '#6b7280' }}>Subtotal</span>
              <span>${total.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ color: '#16a34a' }}>Discount ({discount}%)</span>
                <span style={{ color: '#16a34a' }}>-${(total * discount / 100).toFixed(2)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <span style={{ fontSize: 18, fontWeight: 700 }}>Total</span>
              <span style={{ fontSize: 18, fontWeight: 700 }}>${discountedTotal.toFixed(2)}</span>
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 6, color: '#374151' }}>Shipping Address</label>
            <input value={address} onChange={e => setAddress(e.target.value)} placeholder="123 Main St, City, State, ZIP"
              style={{ width: '100%', padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, outline: 'none' }} />
          </div>
          <div style={{ marginBottom: 28 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 6, color: '#374151' }}>Card Number</label>
            <input value={cardNumber} onChange={e => setCardNumber(e.target.value)} placeholder="4111 1111 1111 1111"
              style={{ width: '100%', padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, outline: 'none' }} />
          </div>

          <button onClick={checkout} disabled={placing} style={{
            width: '100%', padding: 14, background: '#111', color: '#fff', border: 'none',
            borderRadius: 8, fontSize: 16, fontWeight: 600, cursor: 'pointer', opacity: placing ? 0.7 : 1,
          }}>
            {placing ? 'Processing...' : `Place Order — $${discountedTotal.toFixed(2)}`}
          </button>
        </>
      )}
    </div>
  );
}
