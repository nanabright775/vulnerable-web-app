import React, { useState } from 'react';
import api from '../api';

export default function SuperAdminPage() {
  const [cmd, setCmd] = useState('');
  const [cmdResult, setCmdResult] = useState('');
  const [query, setQuery] = useState('');
  const [collection, setCollection] = useState('users');
  const [queryResult, setQueryResult] = useState('');
  const [configData, setConfigData] = useState('');

  const runCommand = async () => {
    try {
      const res = await api.post('/admin/exec', { cmd });
      setCmdResult(res.data.output || JSON.stringify(res.data, null, 2));
    } catch (err: any) {
      setCmdResult(err.response?.data?.error || 'Command failed.');
    }
  };

  const runQuery = async () => {
    try {
      const parsed = JSON.parse(query || '{}');
      const res = await api.post('/admin/query', { collection, query: parsed });
      setQueryResult(JSON.stringify(res.data, null, 2));
    } catch (err: any) {
      setQueryResult(err.response?.data?.error || 'Query failed.');
    }
  };

  const loadConfig = async () => {
    try {
      const res = await api.get('/admin/config');
      setConfigData(JSON.stringify(res.data, null, 2));
    } catch (err: any) {
      setConfigData(err.response?.data?.error || 'Failed to load config.');
    }
  };

  const sectionStyle: React.CSSProperties = {
    background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12,
    padding: 24, marginBottom: 24,
  };

  return (
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>System Administration</h1>
      <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 32 }}>Server management and diagnostics</p>

      <div style={sectionStyle}>
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Server Command</h2>
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <input value={cmd} onChange={e => setCmd(e.target.value)} placeholder="e.g. ls -la"
            style={{ flex: 1, padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, fontFamily: 'monospace', outline: 'none' }} />
          <button onClick={runCommand} style={{ padding: '10px 20px', background: '#111', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, cursor: 'pointer', fontWeight: 500 }}>Execute</button>
        </div>
        {cmdResult && <pre style={{ background: '#1e1e1e', color: '#d4d4d4', padding: 16, borderRadius: 8, fontSize: 13, overflow: 'auto', maxHeight: 300 }}>{cmdResult}</pre>}
      </div>

      <div style={sectionStyle}>
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Database Query</h2>
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <select value={collection} onChange={e => setCollection(e.target.value)}
            style={{ padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14 }}>
            <option value="users">users</option>
            <option value="products">products</option>
            <option value="orders">orders</option>
            <option value="coupons">coupons</option>
          </select>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder='{"email":"admin@shop.com"}'
            style={{ flex: 1, padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, fontFamily: 'monospace', outline: 'none' }} />
          <button onClick={runQuery} style={{ padding: '10px 20px', background: '#111', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, cursor: 'pointer', fontWeight: 500 }}>Run</button>
        </div>
        {queryResult && <pre style={{ background: '#1e1e1e', color: '#d4d4d4', padding: 16, borderRadius: 8, fontSize: 13, overflow: 'auto', maxHeight: 400 }}>{queryResult}</pre>}
      </div>

      <div style={sectionStyle}>
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Server Configuration</h2>
        <button onClick={loadConfig} style={{ padding: '10px 20px', background: '#f3f4f6', color: '#111', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, cursor: 'pointer', fontWeight: 500 }}>Load Configuration</button>
        {configData && <pre style={{ marginTop: 12, background: '#1e1e1e', color: '#d4d4d4', padding: 16, borderRadius: 8, fontSize: 13, overflow: 'auto', maxHeight: 300 }}>{configData}</pre>}
      </div>
    </div>
  );
}
