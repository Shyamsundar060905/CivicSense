import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { Header } from './components/Header';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Dashboard } from './pages/Dashboard';
import { CreateIssue } from './pages/CreateIssue';
import { IssueDetail } from './pages/IssueDetail';
import { AdminDashboard } from './pages/AdminDashboard';
import { MapView } from './pages/MapView';
import { useAuth } from './context/AuthContext';
import { isAdminUser } from './lib/auth';
import { useEffect } from 'react';

import { initClientSocket } from './socket/index.ts';

function App() {
  const { isAuthenticated, user } = useAuth();
  const canAccessAdmin = isAdminUser(user);

  const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    if (isAuthenticated) {
      initClientSocket(SOCKET_URL);
    }
  }, [isAuthenticated, SOCKET_URL]);
  return (
    <Router future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
      {isAuthenticated && <Header />}
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to={canAccessAdmin ? '/admin' : '/dashboard'} />
            ) : (
              <Login />
            )
          }
        />
        <Route
          path="/signup"
          element={
            isAuthenticated ? (
              <Navigate to={canAccessAdmin ? '/admin' : '/dashboard'} />
            ) : (
              <Signup />
            )
          }
        />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create-issue"
          element={
            <ProtectedRoute>
              <CreateIssue />
            </ProtectedRoute>
          }
        />
        <Route
          path="/map"
          element={
            <ProtectedRoute>
              <MapView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/issue/:id"
          element={
            <ProtectedRoute>
              <IssueDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              {canAccessAdmin ? (
                <AdminDashboard />
              ) : (
                <Navigate to="/dashboard" />
              )}
            </ProtectedRoute>
          }
        />

        {/* Default Route */}
        <Route
          path="/"
          element={
            <Navigate
              to={
                isAuthenticated
                  ? canAccessAdmin
                    ? '/admin'
                    : '/dashboard'
                  : '/login'
              }
            />
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
