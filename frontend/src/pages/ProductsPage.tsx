import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => { fetchProducts(); }, [category]);

  const fetchProducts = async () => {
    try {
      const params: any = {};
      if (category) params.category = category;
      if (search) params.name = search;
      const res = await api.get('/products', { params });
      setProducts(res.data.products);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Products</h1>
        <p style={{ color: '#6b7280', fontSize: 15 }}>Browse our collection</p>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
        <input
          placeholder="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && fetchProducts()}
          style={{ flex: 1, padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, outline: 'none' }}
        />
        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          style={{ padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, outline: 'none', background: '#fff', minWidth: 140 }}
        >
          <option value="">All Categories</option>
          <option value="electronics">Electronics</option>
          <option value="accessories">Accessories</option>
          <option value="furniture">Furniture</option>
          <option value="food">Food & Drink</option>
        </select>
        <button
          onClick={fetchProducts}
          style={{ padding: '10px 24px', background: '#111', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 500 }}
        >
          Search
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
        {products.map(p => (
          <Link to={`/products/${p._id}`} key={p._id} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{
              border: '1px solid #e5e7eb', borderRadius: 12, padding: 20,
              transition: 'box-shadow 0.15s', cursor: 'pointer',
            }}
              onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)')}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}
            >
              <div style={{ width: '100%', height: 160, background: '#f3f4f6', borderRadius: 8, marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: 40, overflow: 'hidden' }}>
                {p.imageUrl ? (
                  <img src={p.imageUrl} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} />
                ) : '📦'}
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>{p.name}</h3>
              <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {p.description?.replace(/<[^>]*>/g, '').slice(0, 60)}
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 20, fontWeight: 700, color: '#111' }}>${p.price?.toFixed(2)}</span>
                <span style={{ fontSize: 12, color: '#9ca3af', textTransform: 'capitalize' }}>{p.category}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {products.length === 0 && (
        <p style={{ textAlign: 'center', color: '#9ca3af', marginTop: 48 }}>No products found.</p>
      )}
    </div>
  );
}
