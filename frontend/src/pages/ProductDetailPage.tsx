import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [product, setProduct] = useState<any>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get(`/products/${id}`).then(res => setProduct(res.data)).catch(console.error);
  }, [id]);

  const addReview = async () => {
    if (!reviewComment.trim()) return;
    try {
      await api.post(`/products/${id}/review`, {
        comment: reviewComment,
        rating: reviewRating,
        username: user?.username || 'Anonymous',
      });
      setReviewComment('');
      const res = await api.get(`/products/${id}`);
      setProduct(res.data);
      setMessage('Review submitted!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setMessage(err.response?.data?.error || 'Failed to add review');
    }
  };

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existing = cart.findIndex((item: any) => item.productId === product._id);
    if (existing >= 0) {
      cart[existing].quantity += quantity;
    } else {
      cart.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity,
      });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    setMessage(`Added ${quantity}x ${product.name} to cart`);
    setTimeout(() => setMessage(''), 3000);
  };

  if (!product) return <div style={{ textAlign: 'center', marginTop: 80, color: '#9ca3af' }}>Loading...</div>;

  return (
    <div style={{ maxWidth: 800 }}>
      <div style={{ display: 'flex', gap: 40, marginBottom: 40 }}>
        <div style={{ width: 320, height: 320, background: '#f3f4f6', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, flexShrink: 0, overflow: 'hidden' }}>
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 12 }} />
          ) : '📦'}
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 13, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>{product.category}</p>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>{product.name}</h1>
          <div dangerouslySetInnerHTML={{ __html: product.description }} style={{ color: '#6b7280', fontSize: 15, marginBottom: 20, lineHeight: 1.6 }} />
          <p style={{ fontSize: 32, fontWeight: 800, color: '#111', marginBottom: 4 }}>${product.price?.toFixed(2)}</p>
          <p style={{ fontSize: 14, color: product.stock > 0 ? '#059669' : '#dc2626', marginBottom: 24 }}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </p>

          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
            <input
              type="number" value={quantity} onChange={e => setQuantity(Math.max(1, Number(e.target.value)))}
              min={1} style={{ width: 70, padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, textAlign: 'center' }}
            />
            <button onClick={addToCart} style={{
              flex: 1, padding: 12, background: '#111', color: '#fff', border: 'none',
              borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer',
            }}>
              Add to Cart
            </button>
          </div>

          {message && (
            <div style={{ padding: '10px 16px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, color: '#16a34a', fontSize: 14 }}>
              {message}
            </div>
          )}
        </div>
      </div>

      <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 32 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>
          Reviews ({product.reviews?.length || 0})
        </h2>

        {product.reviews?.length > 0 ? product.reviews.map((r: any, i: number) => (
          <div key={i} style={{ padding: '16px 0', borderBottom: '1px solid #f3f4f6' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontWeight: 600, fontSize: 14 }}>{r.username}</span>
              <span style={{ color: '#f59e0b', fontSize: 14 }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
            </div>
            <div dangerouslySetInnerHTML={{ __html: r.comment }} style={{ color: '#4b5563', fontSize: 14, lineHeight: 1.5 }} />
          </div>
        )) : (
          <p style={{ color: '#9ca3af', fontSize: 14 }}>No reviews yet. Be the first to leave a review.</p>
        )}

        <div style={{ marginTop: 32, padding: 24, background: '#f9fafb', borderRadius: 12 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Write a Review</h3>
          <textarea
            placeholder="Share your experience with this product..."
            value={reviewComment}
            onChange={e => setReviewComment(e.target.value)}
            style={{ width: '100%', padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, minHeight: 80, resize: 'vertical', outline: 'none', marginBottom: 12 }}
          />
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <select value={reviewRating} onChange={e => setReviewRating(Number(e.target.value))}
              style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14 }}>
              {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Star{n !== 1 ? 's' : ''}</option>)}
            </select>
            <button onClick={addReview} style={{
              padding: '8px 24px', background: '#111', color: '#fff', border: 'none',
              borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: 'pointer',
            }}>Submit</button>
          </div>
        </div>
      </div>
    </div>
  );
}
