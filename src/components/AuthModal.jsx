import React, { useState } from 'react';
import { authApi } from '../utils/api';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setError('');
  };

  const handleSwitchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result =
        mode === 'register'
          ? await authApi.register({ name, email, password })
          : await authApi.login({ email, password });

      onAuthSuccess(result.accessToken, result.user);
      resetForm();
      onClose();
    } catch (err) {
      if (err.status === 429) {
        setError(
          'Terlalu banyak percobaan login (429 Too Many Requests). Tunggu 1 menit lalu coba lagi.',
        );
      } else {
        setError(err.message || 'Autentikasi gagal');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.78)', zIndex: 1080 }}
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-dialog-centered"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="modal-content text-light rounded-4 overflow-hidden"
          style={{
            background: 'linear-gradient(180deg, #1b1e23 0%, #121417 100%)',
            border: '1px solid rgba(210, 159, 34, 0.4)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8)',
          }}
        >
          <div className="modal-header border-secondary border-opacity-25 px-4 py-3">
            <div>
              <h5 className="modal-title gold-text fw-bold mb-0">
                <i className="bi bi-shield-lock me-2"></i>
                {mode === 'login' ? 'Masuk ke PLAYANG' : 'Daftar Akun Baru'}
              </h5>
              <small className="text-secondary">
                Autentikasi JWT untuk akses & CRUD tokoh wayang
              </small>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>

          <div className="modal-body p-4">
            <div className="btn-group w-100 mb-4 rounded-pill border border-secondary p-1">
              <button
                type="button"
                className={`btn btn-sm rounded-pill fw-semibold ${
                  mode === 'login' ? 'btn-warning text-dark' : 'btn-link text-light text-decoration-none'
                }`}
                onClick={() => handleSwitchMode('login')}
              >
                Masuk (Login)
              </button>
              <button
                type="button"
                className={`btn btn-sm rounded-pill fw-semibold ${
                  mode === 'register' ? 'btn-warning text-dark' : 'btn-link text-light text-decoration-none'
                }`}
                onClick={() => handleSwitchMode('register')}
              >
                Daftar (Register)
              </button>
            </div>

            {error && (
              <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3">
                <i className="bi bi-exclamation-triangle-fill me-2"></i>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {mode === 'register' && (
                <div className="mb-3">
                  <label className="form-label small text-warning fw-semibold">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    className="form-control bg-dark text-light border-secondary"
                    placeholder="Contoh: Bawor Banyumas"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="mb-3">
                <label className="form-label small text-warning fw-semibold">
                  Email
                </label>
                <input
                  type="email"
                  className="form-control bg-dark text-light border-secondary"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label small text-warning fw-semibold">
                  Password {mode === 'register' && <span className="text-secondary fw-normal">(min. 6 karakter)</span>}
                </label>
                <input
                  type="password"
                  className="form-control bg-dark text-light border-secondary"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={mode === 'register' ? 6 : 1}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-warning w-100 rounded-pill fw-bold py-2"
              >
                {loading
                  ? 'Memproses...'
                  : mode === 'login'
                    ? 'Masuk & Dapatkan Token JWT'
                    : 'Daftar & Masuk'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
