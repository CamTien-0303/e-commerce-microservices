import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation() as any;

  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const u = await login(userName, password);
      const from = location?.state?.from as string | undefined;
      if (from) navigate(from, { replace: true });
      else navigate(u.role === 'admin' ? '/admin' : '/shop', { replace: true });
    } catch (err: any) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: 24,
    }}>
      <div style={{
        width: 440,
        maxWidth: '100%',
        background: 'white',
        borderRadius: 16,
        padding: '2.5rem 2rem',
        boxShadow: '0 25px 50px rgba(0,0,0,0.15)',
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>🏪</div>
          <div style={{
            fontFamily: 'Outfit, sans-serif',
            fontSize: '1.5rem',
            fontWeight: 700,
            background: 'linear-gradient(135deg, #6366f1, #a78bfa)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: 4,
          }}>
            Rainbow Shop
          </div>
          <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
            Đăng nhập để tiếp tục mua sắm
          </div>
        </div>

        {error && <div className="errorBanner">{error}</div>}

        <form onSubmit={onSubmit}>
          <div className="formGroup">
            <label htmlFor="login-username">Tên đăng nhập</label>
            <input
              id="login-username"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Nhập tên đăng nhập..."
              autoComplete="username"
              autoFocus
            />
          </div>
          <div className="formGroup">
            <label htmlFor="login-password">Mật khẩu</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu..."
              autoComplete="current-password"
            />
          </div>

          <button
            className="btn"
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.75rem',
              fontSize: '0.95rem',
              fontWeight: 700,
              marginTop: 8,
              borderRadius: 10,
            }}
          >
            {loading ? '⏳ Đang đăng nhập...' : '🔐 Đăng nhập'}
          </button>
        </form>

        <div style={{
          textAlign: 'center',
          marginTop: '1.5rem',
          color: '#94a3b8',
          fontSize: '0.85rem',
        }}>
          Chưa có tài khoản?{' '}
          <Link to="/register" style={{ color: '#6366f1', fontWeight: 600 }}>
            Đăng ký ngay
          </Link>
        </div>
      </div>
    </div>
  );
}
