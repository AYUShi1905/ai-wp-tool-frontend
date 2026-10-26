import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SiteProvider } from './context/SiteContext';
import { ChatLayout } from './components/layout/ChatLayout';
import { PageLayout } from './components/layout/PageLayout';
import { AuthPage } from './pages/AuthPage';
import { ChatPage } from './pages/ChatPage';
import { SiteManagementPage } from './pages/SiteManagementPage';
import { SiteBackupsPage } from './pages/SiteBackupsPage';
import { ProfilePage } from './pages/ProfilePage';


// Protected Route Guard
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

// Public Route Guard (Redirects to /chat if already authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (isAuthenticated) {
    const from = location.state?.from?.pathname || '/chat';
    return <Navigate to={from} replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Health Check Routes (Prevents SPA redirect to /login) */}
      <Route path="/health" element={<div style={{ padding: 12, fontFamily: 'monospace' }}>OK</div>} />
      <Route path="/health.html" element={<div style={{ padding: 12, fontFamily: 'monospace' }}>OK</div>} />

      {/* Public Authentication Routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <AuthPage defaultMode="signin" />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <AuthPage defaultMode="signup" />
          </PublicRoute>
        }
      />

      {/* Protected Chat Workspace Routes (With Left Chat Sidebar & Chat Header) */}
      <Route
        element={
          <ProtectedRoute>
            <ChatLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/chat" replace />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/chat/:chatId" element={<ChatPage />} />
      </Route>

      {/* Protected Standalone Management & Profile Routes (Full-page standalone layout without Chat sidebar) */}
      <Route
        element={
          <ProtectedRoute>
            <PageLayout />
          </ProtectedRoute>
        }
      >
        {/* Dedicated Site Operations & Management Routes */}
        <Route path="/sites" element={<SiteManagementPage />} />
        <Route path="/sites/:siteId" element={<SiteManagementPage />} />
        <Route path="/sites/:siteId/sections" element={<SiteManagementPage defaultTab="sections" />} />
        <Route path="/sections" element={<SiteManagementPage defaultTab="sections" />} />
        <Route path="/sites/:siteId/backups" element={<SiteBackupsPage />} />
        <Route path="/backups" element={<SiteBackupsPage />} />

        {/* Dedicated User Account & Security Profile Route */}
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      {/* Wildcard Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <SiteProvider>
            <AppRoutes />
          </SiteProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
