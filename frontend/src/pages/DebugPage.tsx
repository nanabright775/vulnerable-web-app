import React, { useState } from 'react';
import api from '../api';

export default function DebugPage() {
  const [sysInfo, setSysInfo] = useState('');
  const [envVars, setEnvVars] = useState('');
  const [evalCode, setEvalCode] = useState('');
  const [evalResult, setEvalResult] = useState('');
  const [healthStatus, setHealthStatus] = useState('');

  const loadSysInfo = async () => {
    try {
      const res = await api.get('/debug/info');
      setSysInfo(JSON.stringify(res.data, null, 2));
    } catch (err: any) {
      setSysInfo(err.response?.data?.error || 'Failed to load.');
    }
  };

  const loadEnv = async () => {
    try {
      const res = await api.get('/debug/env');
      setEnvVars(JSON.stringify(res.data, null, 2));
    } catch (err: any) {
      setEnvVars(err.response?.data?.error || 'Failed to load.');
    }
  };

  const runEval = async () => {
    try {
      const res = await api.post('/debug/eval', { code: evalCode });
      setEvalResult(JSON.stringify(res.data, null, 2));
    } catch (err: any) {
      setEvalResult(err.response?.data?.error || 'Eval failed.');
    }
  };

  const checkHealth = async () => {
    try {
      const res = await api.get('/debug/health');
      setHealthStatus(JSON.stringify(res.data, null, 2));
    } catch (err: any) {
      setHealthStatus(err.response?.data?.error || 'Health check failed.');
    }
  };

  const sectionStyle: React.CSSProperties = {
    background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12,
    padding: 24, marginBottom: 24,
  };

  return (
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>System Diagnostics</h1>
      <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 32 }}>Server health monitoring and diagnostics tools</p>

      <div style={sectionStyle}>
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Health Check</h2>
        <button onClick={checkHealth} style={{ padding: '10px 20px', background: '#111', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, cursor: 'pointer', fontWeight: 500 }}>Run Health Check</button>
        {healthStatus && <pre style={{ marginTop: 12, background: '#1e1e1e', color: '#d4d4d4', padding: 16, borderRadius: 8, fontSize: 13, overflow: 'auto', maxHeight: 250 }}>{healthStatus}</pre>}
      </div>

      <div style={sectionStyle}>
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>System Information</h2>
        <button onClick={loadSysInfo} style={{ padding: '10px 20px', background: '#f3f4f6', color: '#111', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, cursor: 'pointer', fontWeight: 500 }}>Load System Info</button>
        {sysInfo && <pre style={{ marginTop: 12, background: '#1e1e1e', color: '#d4d4d4', padding: 16, borderRadius: 8, fontSize: 13, overflow: 'auto', maxHeight: 300 }}>{sysInfo}</pre>}
      </div>

      <div style={sectionStyle}>
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Environment</h2>
        <button onClick={loadEnv} style={{ padding: '10px 20px', background: '#f3f4f6', color: '#111', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, cursor: 'pointer', fontWeight: 500 }}>Load Environment Variables</button>
        {envVars && <pre style={{ marginTop: 12, background: '#1e1e1e', color: '#d4d4d4', padding: 16, borderRadius: 8, fontSize: 13, overflow: 'auto', maxHeight: 300 }}>{envVars}</pre>}
      </div>

      <div style={sectionStyle}>
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Code Evaluation</h2>
        <textarea value={evalCode} onChange={e => setEvalCode(e.target.value)} placeholder="Enter expression..."
          rows={3} style={{ width: '100%', padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, fontFamily: 'monospace', resize: 'vertical', outline: 'none', marginBottom: 12 }} />
        <button onClick={runEval} style={{ padding: '10px 20px', background: '#111', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, cursor: 'pointer', fontWeight: 500 }}>Evaluate</button>
        {evalResult && <pre style={{ marginTop: 12, background: '#1e1e1e', color: '#d4d4d4', padding: 16, borderRadius: 8, fontSize: 13, overflow: 'auto', maxHeight: 300 }}>{evalResult}</pre>}
      </div>
    </div>
  );
}
