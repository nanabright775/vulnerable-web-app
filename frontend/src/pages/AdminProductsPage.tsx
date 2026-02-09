import React, { useEffect, useState } from 'react';
import api from '../api';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '', description: '', price: '', category: '', stock: '', imageUrl: '',
  });

  const load = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data?.products || res.data || []);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load products.');
    }
  };

  useEffect(() => { load(); }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm({ name: '', description: '', price: '', category: '', stock: '', imageUrl: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const startEdit = (p: any) => {
    setEditingId(p._id);
    setForm({
      name: p.name || '',
      description: p.description || '',
      price: String(p.price ?? ''),
      category: p.category || '',
      stock: String(p.stock ?? ''),
      imageUrl: p.imageUrl || '',
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        price: parseFloat(form.price),
        category: form.category || 'general',
        stock: parseInt(form.stock) || 100,
        imageUrl: form.imageUrl || undefined,
      };
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post('/products', payload);
      }
      resetForm();
      load();
    } catch (err: any) {
      alert(err.response?.data?.error || (editingId ? 'Failed to update product.' : 'Failed to create product.'));
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/products/${id}`);
      load();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Delete failed.');
    }
  };

  if (error) return <div style={{ padding: 40, color: '#dc2626' }}>{error}</div>;

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 14px', border: '1px solid #d1d5db',
    borderRadius: 8, fontSize: 14, outline: 'none',
  };
  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 6, color: '#374151',
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>Product Management</h1>
        <button onClick={() => { if (showForm) { resetForm(); } else { setEditingId(null); setForm({ name: '', description: '', price: '', category: '', stock: '', imageUrl: '' }); setShowForm(true); } }} style={{
          padding: '10px 24px', background: '#111', color: '#fff', border: 'none',
          borderRadius: 8, fontSize: 14, cursor: 'pointer', fontWeight: 500,
        }}>
          {showForm ? 'Cancel' : '+ Add Product'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} style={{
          background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12,
          padding: 24, marginBottom: 32,
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={labelStyle}>Product Name *</label>
              <input name="name" value={form.name} onChange={handleChange} required placeholder="e.g. Wireless Headphones" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Category</label>
              <select name="category" value={form.category} onChange={handleChange} style={inputStyle}>
                <option value="">Select category</option>
                <option value="electronics">Electronics</option>
                <option value="clothing">Clothing</option>
                <option value="home">Home & Garden</option>
                <option value="sports">Sports</option>
                <option value="books">Books</option>
                <option value="general">General</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Price ($) *</label>
              <input name="price" type="number" step="0.01" min="0" value={form.price} onChange={handleChange} required placeholder="29.99" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Stock Quantity</label>
              <input name="stock" type="number" min="0" value={form.stock} onChange={handleChange} placeholder="100" style={inputStyle} />
            </div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Description *</label>
            <textarea name="description" value={form.description} onChange={handleChange} required rows={3}
              placeholder="Describe the product..." style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={labelStyle}>Image URL</label>
            <input name="imageUrl" value={form.imageUrl} onChange={handleChange} placeholder="https://example.com/image.jpg" style={inputStyle} />
          </div>
          <button type="submit" disabled={saving} style={{
            padding: '12px 32px', background: '#111', color: '#fff', border: 'none',
            borderRadius: 8, fontSize: 14, cursor: 'pointer', fontWeight: 600, opacity: saving ? 0.7 : 1,
          }}>
            {saving ? (editingId ? 'Updating...' : 'Creating...') : (editingId ? 'Update Product' : 'Create Product')}
          </button>
        </form>
      )}

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead>
          <tr style={{ textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>
            <th style={{ padding: '10px 12px' }}>Product</th>
            <th style={{ padding: '10px 12px' }}>Category</th>
            <th style={{ padding: '10px 12px' }}>Price</th>
            <th style={{ padding: '10px 12px' }}>Stock</th>
            <th style={{ padding: '10px 12px', textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map(p => (
            <tr key={p._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
              <td style={{ padding: '10px 12px' }}>
                <p style={{ fontWeight: 600, marginBottom: 2 }}>{p.name}</p>
                <p style={{ fontSize: 12, color: '#9ca3af' }}>{p._id}</p>
              </td>
              <td style={{ padding: '10px 12px', color: '#6b7280' }}>{p.category || '—'}</td>
              <td style={{ padding: '10px 12px', fontWeight: 500 }}>${p.price?.toFixed(2)}</td>
              <td style={{ padding: '10px 12px' }}>{p.stock ?? '—'}</td>
              <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                <button onClick={() => startEdit(p)} style={{
                  padding: '6px 14px', background: '#f3f4f6', color: '#111',
                  border: 'none', borderRadius: 6, fontSize: 12, cursor: 'pointer', fontWeight: 500, marginRight: 8,
                }}>Edit</button>
                <button onClick={() => deleteProduct(p._id, p.name)} style={{
                  padding: '6px 14px', background: '#fee2e2', color: '#dc2626',
                  border: 'none', borderRadius: 6, fontSize: 12, cursor: 'pointer', fontWeight: 500,
                }}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {products.length === 0 && (
        <p style={{ textAlign: 'center', padding: 40, color: '#9ca3af' }}>No products found.</p>
      )}
    </div>
  );
}
