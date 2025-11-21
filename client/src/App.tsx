import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TodoDashboard from './pages/TodoDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { AuthProvider, useAuth } from './context/AuthContext';

const ProtectedRoute: React.FC<{ children: React.ReactElement; roles?: string[] }> = ({
  children,
  roles,
}) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-lg font-semibold tracking-tight">
            Secure<span className="text-emerald-400">Todo</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            {user && (
              <>
                <Link to="/" className="hover:text-emerald-300">
                  Dashboard
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="hover:text-emerald-300">
                    Admin
                  </Link>
                )}
                <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">
                  {user.username} • {user.role}
                </span>
                <button
                  onClick={logout}
                  className="rounded-full bg-emerald-500 px-3 py-1 text-xs font-medium text-slate-900 hover:bg-emerald-400"
                >
                  Logout
                </button>
              </>
            )}
            {!user && (
              <>
                <Link to="/login" className="hover:text-emerald-300">
                  Login
                </Link>
                <Link to="/register" className="hover:text-emerald-300">
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
};

const AppRoutes: React.FC = () => (
  <Layout>
    <Routes>
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <TodoDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </Layout>
);

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
};

export default App;


