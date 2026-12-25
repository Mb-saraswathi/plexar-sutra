import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import AuthModal from './components/AuthModal';
import ToastContainer from './components/ToastContainer';
import { authAPI } from './services/api';

function AppRoutes() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const raw = sessionStorage.getItem('plexar_user');
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  // Verify token on mount if session exists
  useEffect(() => {
    const token = sessionStorage.getItem('plexar_token');
    if (token && !currentUser) {
      authAPI
        .me()
        .then((res) => {
          setCurrentUser(res.user);
          sessionStorage.setItem('plexar_user', JSON.stringify(res.user));
        })
        .catch(() => {
          sessionStorage.removeItem('plexar_token');
          sessionStorage.removeItem('plexar_user');
        });
    }
  }, [currentUser]);

  const handleOpenAuth = (mode) => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (user, token) => {
    setCurrentUser(user);
    sessionStorage.setItem('plexar_token', token);
    sessionStorage.setItem('plexar_user', JSON.stringify(user));
    navigate('/dashboard/overview');
  };

  const handleUpdateCurrentUser = (updatedUser) => {
    setCurrentUser(updatedUser);
    sessionStorage.setItem('plexar_user', JSON.stringify(updatedUser));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem('plexar_token');
    sessionStorage.removeItem('plexar_user');
    navigate('/');
    showToast('Signed out successfully.');
  };

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={
            <LandingPage
              currentUser={currentUser}
              onOpenAuth={handleOpenAuth}
              onLogout={handleLogout}
            />
          }
        />
        <Route
          path="/dashboard"
          element={
            currentUser ? (
              <Navigate to="/dashboard/overview" replace />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/dashboard/:tab"
          element={
            currentUser ? (
              <DashboardPage
                currentUser={currentUser}
                onUpdateCurrentUser={handleUpdateCurrentUser}
                onLogout={handleLogout}
                showToast={showToast}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        showToast={showToast}
      />

      <ToastContainer toasts={toasts} />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
