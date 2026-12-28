import { useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const ACCOUNT_ROLES = [
  { key: 'Guest', label: 'Guest User', sub: 'New Account' },
  { key: 'Member', label: 'Team Member', sub: 'Workspace Creator' },
  { key: 'Admin', label: 'Admin', sub: 'Team Leader' }
];

export default function AuthModal({ isOpen, initialMode = 'login', onClose, onAuthSuccess, showToast }) {
  const [mode, setMode] = useState(initialMode);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup state
  const [signupRole, setSignupRole] = useState('Guest');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupBio, setSignupBio] = useState('');

  const resetForms = () => {
    setLoginEmail('');
    setLoginPassword('');
    setSignupRole('Guest');
    setSignupName('');
    setSignupEmail('');
    setSignupPassword('');
    setSignupBio('');
    setError('');
    setShowPassword(false);
  };

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      resetForms();
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const switchMode = (nextMode) => {
    setMode(nextMode);
    resetForms();
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await authAPI.login(loginEmail.trim(), loginPassword);
      onAuthSuccess(data.user, data.token);
      showToast(`Welcome back, ${data.user.name}!`);
      resetForms();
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
        name: signupName.trim(),
        email: signupEmail.trim(),
        password: signupPassword,
        role: signupRole,
        bio: signupBio.trim()
      });
      onAuthSuccess(data.user, data.token);
      showToast(`Account created for ${data.user.name}!`);
      resetForms();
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
        ? 'Admin Registration'
        : signupRole === 'Member'
          ? 'Team Member Registration'
          : 'Create Guest Account'
      : 'Sign In';

  const modalSub =
    mode === 'signup'
      ? signupRole === 'Admin'
        ? 'Create an Admin account to review deliverables and manage the team'
        : signupRole === 'Member'
          ? 'Register as a Plexar Sutra team member to collaborate and upload work'
          : 'Create a new Guest User account with your email and password'
      : 'Sign in to your Plexar Sutra account with your email and password';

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
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '6px',
              padding: '4px',
              background: '#F1F5F9',
              borderRadius: '10px',
              marginBottom: '16px'
            }}
          >
            <button
              type="button"
              onClick={() => switchMode('login')}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                background: mode === 'login' ? 'var(--navy-deep)' : 'transparent',
                color: mode === 'login' ? 'var(--white)' : 'var(--slate)'
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                background: mode === 'signup' ? 'var(--navy-deep)' : 'transparent',
                color: mode === 'signup' ? 'var(--white)' : 'var(--slate)'
              }}
            >
              Create Account
            </button>
          </div>

          {error && <div className="alert-error">{error}</div>}

          {mode === 'login' ? (
            <form key="login-form" onSubmit={handleLoginSubmit} autoComplete="off">
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  name="plexar_login_email"
                  className="form-control"
                  placeholder="name@example.com"
                  autoComplete="off"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="plexar_login_password"
                    className="form-control"
                    style={{ paddingRight: '68px' }}
                    placeholder="Enter your password"
                    autoComplete="new-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      border: 'none',
                      background: 'none',
                      color: 'var(--navy)',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              <button type="submit" className="btn btn-navy" style={{ width: '100%' }} disabled={loading}>
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
              <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--muted)', marginTop: '14px' }}>
                Don&apos;t have an account?{' '}
                <a
                  href="#signup"
                  style={{ color: 'var(--gold)', fontWeight: 600 }}
                  onClick={(e) => {
                    e.preventDefault();
                    switchMode('signup');
                  }}
                >
                  Create an account
                </a>
              </p>
            </form>
          ) : (
            <form key={`signup-form-${signupRole}`} onSubmit={handleSignupSubmit} autoComplete="off">
              <div className="form-group">
                <label className="form-label">Account Type *</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                  {ACCOUNT_ROLES.map((r) => {
                    const active = signupRole === r.key;
                    return (
                      <button
                        key={r.key}
                        type="button"
                        onClick={() => {
                          setSignupRole(r.key);
                          setSignupName('');
                          setSignupEmail('');
                          setSignupPassword('');
                          setSignupBio('');
                          setError('');
                          setShowPassword(false);
                        }}
                        style={{
                          padding: '9px 8px',
                          borderRadius: '8px',
                          border: active ? '2px solid var(--gold)' : '1px solid var(--border)',
                          background: active ? 'var(--navy-deep)' : '#F8FAFC',
                          color: active ? 'var(--white)' : 'var(--navy)',
                          cursor: 'pointer',
                          textAlign: 'center'
                        }}
                      >
                        <div style={{ fontSize: '12.5px', fontWeight: 700 }}>{r.label}</div>
                        <div
                          style={{
                            fontSize: '10.5px',
                            color: active ? 'var(--gold-light)' : 'var(--muted)',
                            marginTop: '2px'
                          }}
                        >
                          {r.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  name="plexar_signup_name"
                  className="form-control"
                  placeholder="Enter your full name"
                  autoComplete="off"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  name="plexar_signup_email"
                  className="form-control"
                  placeholder="name@example.com"
                  autoComplete="off"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="plexar_signup_password"
                    className="form-control"
                    style={{ paddingRight: '68px' }}
                    placeholder="Minimum 6 characters"
                    autoComplete="new-password"
                    minLength={6}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      border: 'none',
                      background: 'none',
                      color: 'var(--navy)',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Role / Focus Area (optional)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g., Content Creator, Script Writer, Viewer"
                  value={signupBio}
                  onChange={(e) => setSignupBio(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
              <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--muted)', marginTop: '14px' }}>
                Already have an account?{' '}
                <a
                  href="#login"
                  style={{ color: 'var(--navy)', fontWeight: 600 }}
                  onClick={(e) => {
                    e.preventDefault();
                    switchMode('login');
                  }}
                >
                  Sign In
                </a>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
