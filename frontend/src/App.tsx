import React from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import OrdersPage from './pages/OrdersPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsersPage from './pages/AdminUsersPage';
import CartPage from './pages/CartPage';
import AdminProductsPage from './pages/AdminProductsPage';
import SuperAdminPage from './pages/SuperAdminPage';
import DebugPage from './pages/DebugPage';

const navStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  padding: '0 32px', backgroundColor: '#fff', color: '#333',
  height: 64, borderBottom: '1px solid #e5e7eb',
};
const linkStyle: React.CSSProperties = {
  color: '#374151', textDecoration: 'none', marginRight: 28, fontSize: 14, fontWeight: 500,
};
const mainStyle: React.CSSProperties = {
  maxWidth: 1200, margin: '0 auto', padding: '32px 20px',
  minHeight: 'calc(100vh - 64px)',
};

function NavBar() {
  const { user, logout } = useAuth();

  return (
    <nav style={navStyle}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Link to="/" style={{ color: '#111', textDecoration: 'none', fontSize: 20, fontWeight: 800, marginRight: 48, letterSpacing: -0.5 }}>
          ShopZone
        </Link>
        <Link to="/products" style={linkStyle}>Products</Link>
        {user && <Link to="/orders" style={linkStyle}>Orders</Link>}
        {user && <Link to="/cart" style={linkStyle}>Cart</Link>}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {user ? (
          <>
            <Link to="/dashboard" style={{ ...linkStyle, marginRight: 0 }}>{user.username}</Link>
            <button onClick={logout} style={{
              background: '#111', border: 'none', color: '#fff',
              padding: '8px 20px', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 500,
            }}>Sign Out</button>
          </>
        ) : (
          <>
            <Link to="/login" style={linkStyle}>Sign In</Link>
            <Link to="/register" style={{
              background: '#111', color: '#fff', textDecoration: 'none',
              padding: '8px 20px', borderRadius: 6, fontSize: 13, fontWeight: 500,
            }}>Get Started</Link>
          </>
        )}
      </div>
    </nav>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <main style={mainStyle}>
          <Routes>
            <Route path="/" element={<Navigate to="/products" />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/products" element={<AdminProductsPage />} />
            <Route path="/superadmin" element={<SuperAdminPage />} />
            <Route path="/debug" element={<DebugPage />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
