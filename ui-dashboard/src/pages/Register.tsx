import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    userName: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    email: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.userName.trim()) { setError('Vui lòng nhập tên đăng nhập.'); return; }
    if (!form.firstName.trim()) { setError('Vui lòng nhập họ.'); return; }
    if (!form.email.trim()) { setError('Vui lòng nhập email.'); return; }
    if (!form.password) { setError('Vui lòng nhập mật khẩu.'); return; }
    if (form.password.length < 3) { setError('Mật khẩu phải có ít nhất 3 ký tự.'); return; }
    if (form.password !== form.confirmPassword) { setError('Mật khẩu xác nhận không khớp.'); return; }

    setLoading(true);
    try {
      await register(form.userName, form.password, form.firstName, form.lastName, form.email);
      navigate('/shop', { replace: true });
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
        width: 500,
        maxWidth: '100%',
        background: 'white',
        borderRadius: 16,
        padding: '2.5rem 2rem',
        boxShadow: '0 25px 50px rgba(0,0,0,0.15)',
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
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
            Tạo tài khoản
          </div>
          <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
            Đăng ký để bắt đầu mua sắm tại Rainbow Shop
          </div>
        </div>

        {error && <div className="errorBanner">{error}</div>}

        <form onSubmit={onSubmit}>
          {/* Row: firstname + lastname */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="formGroup">
              <label htmlFor="reg-firstname">Họ *</label>
              <input
                id="reg-firstname"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                placeholder="Nguyễn"
                autoFocus
              />
            </div>
            <div className="formGroup">
              <label htmlFor="reg-lastname">Tên</label>
              <input
                id="reg-lastname"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                placeholder="Văn A"
              />
            </div>
          </div>

          <div className="formGroup">
            <label htmlFor="reg-email">Email *</label>
            <input
              id="reg-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="email@example.com"
            />
          </div>

          <div className="formGroup">
            <label htmlFor="reg-username">Tên đăng nhập *</label>
            <input
              id="reg-username"
              name="userName"
              value={form.userName}
              onChange={handleChange}
              placeholder="Tên đăng nhập dùng để đăng nhập"
              autoComplete="username"
            />
          </div>

          {/* Row: password + confirm */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="formGroup">
              <label htmlFor="reg-password">Mật khẩu *</label>
              <input
                id="reg-password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Ít nhất 3 ký tự"
                autoComplete="new-password"
              />
            </div>
            <div className="formGroup">
              <label htmlFor="reg-confirm">Xác nhận</label>
              <input
                id="reg-confirm"
                name="confirmPassword"
                type="password"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Nhập lại mật khẩu"
                autoComplete="new-password"
              />
            </div>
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
            {loading ? '⏳ Đang tạo tài khoản...' : '✨ Tạo tài khoản'}
          </button>
        </form>

        <div style={{
          textAlign: 'center',
          marginTop: '1.5rem',
          color: '#94a3b8',
          fontSize: '0.85rem',
        }}>
          Đã có tài khoản?{' '}
          <Link to="/login" style={{ color: '#6366f1', fontWeight: 600 }}>
            Đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
}
