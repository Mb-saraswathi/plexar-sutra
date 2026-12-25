import { useState, useEffect } from 'react';
import { authAPI } from '../services/api';

export default function AuthModal({ isOpen, initialMode = 'login', onClose, onAuthSuccess, showToast }) {
  const [mode, setMode] = useState(initialMode);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup state
  const [signupRole, setSignupRole] = useState('Member');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupBio, setSignupBio] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError('');
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const quickFill = (email, password) => {
    setLoginEmail(email);
    setLoginPassword(password);
    setError('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await authAPI.login(loginEmail, loginPassword);
      onAuthSuccess(data.user, data.token);
      showToast(`Welcome back, ${data.user.name}!`);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await authAPI.signup({
        name: signupName,
        email: signupEmail,
        password: signupPassword,
        role: signupRole,
        bio: signupBio
      });
      onAuthSuccess(data.user, data.token);
      showToast(`Profile created for ${data.user.name}!`);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const modalTitle =
    mode === 'signup'
      ? signupRole === 'Admin'
        ? 'Admin Sign Up'
        : 'Create Profile'
      : 'Welcome Back';

  const modalSub =
    mode === 'signup'
      ? signupRole === 'Admin'
        ? 'Create a Team Leader / Admin account to manage & approve work'
        : 'Sign up to join Plexar Sutra & upload work'
      : 'Sign in to your Plexar Sutra workspace';

  return (
    <div
      id="auth-modal"
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <div>
            <h3>{modalTitle}</h3>
            <p>{modalSub}</p>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>
            &times;
          </button>
        </div>

        <div className="modal-body">
          {error && <div className="alert-error">{error}</div>}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="rahul@plexarsutra.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Enter password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-navy" style={{ width: '100%' }} disabled={loading}>
                {loading ? 'Signing In...' : 'Log In to Workspace'}
              </button>
              <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--muted)', marginTop: '12px' }}>
                New here?{' '}
                <a
                  href="#signup"
                  style={{ color: 'var(--gold)', fontWeight: 600 }}
                  onClick={(e) => {
                    e.preventDefault();
                    setMode('signup');
                    setError('');
                  }}
                >
                  Create an account
                </a>
              </p>

              <div className="quick-accounts">
                <div className="quick-accounts-label">Quick Team Login (One-Click Demo)</div>
                <div className="quick-btns">
                  <button
                    type="button"
                    className="quick-btn"
                    onClick={() => quickFill('rahul@plexarsutra.com', 'rahul123')}
                  >
                    Sai Rahul (Admin)
                  </button>
                  <button
                    type="button"
                    className="quick-btn"
                    onClick={() => quickFill('mohan@plexarsutra.com', 'mohan123')}
                  >
                    Mohan
                  </button>
                  <button
                    type="button"
                    className="quick-btn"
                    onClick={() => quickFill('akash@plexarsutra.com', 'akash123')}
                  >
                    Akash
                  </button>
                  <button
                    type="button"
                    className="quick-btn"
                    onClick={() => quickFill('saraswathi@plexarsutra.com', 'saraswathi123')}
                  >
                    Saraswathi
                  </button>
                  <button
                    type="button"
                    className="quick-btn"
                    onClick={() => quickFill('rahul.editor@plexarsutra.com', 'rahuleditor123')}
                  >
                    Rahul (Editor)
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit}>
              <div className="form-group">
                <label className="form-label">Sign Up As *</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${signupRole === 'Member' ? 'btn-navy' : 'btn-outline-dark'}`}
                    onClick={() => setSignupRole('Member')}
                  >
                    Team Member Sign Up
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${signupRole === 'Admin' ? 'btn-primary' : 'btn-outline-dark'}`}
                    onClick={() => setSignupRole('Admin')}
                  >
                    Admin Sign Up
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter your full name"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="you@plexarsutra.com"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password *</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Minimum 4 characters"
                  minLength={4}
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Focus Area</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g., Content Writing, Research, Design"
                  value={signupBio}
                  onChange={(e) => setSignupBio(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                {loading ? 'Creating Profile...' : 'Sign Up & Create Profile'}
              </button>
              <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--muted)', marginTop: '12px' }}>
                Already have an account?{' '}
                <a
                  href="#login"
                  style={{ color: 'var(--navy)', fontWeight: 600 }}
                  onClick={(e) => {
                    e.preventDefault();
                    setMode('login');
                    setError('');
                  }}
                >
                  Log In
                </a>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
