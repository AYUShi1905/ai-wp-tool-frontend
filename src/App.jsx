import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SiteProvider } from './context/SiteContext';
import { ChatLayout } from './components/layout/ChatLayout';
import { AuthPage } from './pages/AuthPage';
import { ChatPage } from './pages/ChatPage';
import { SiteManagementPage } from './pages/SiteManagementPage';
import { SiteSectionsPage } from './pages/SiteSectionsPage';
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

      {/* Protected Application Workspace Routes (Unified App Shell with ChatHeader & SidebarLayout) */}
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

        {/* Dedicated Site Operations & Management Routes */}
        <Route path="/sites" element={<SiteManagementPage />} />
        <Route path="/sites/:siteId" element={<SiteManagementPage />} />
        <Route path="/sites/:siteId/sections" element={<SiteSectionsPage />} />
        <Route path="/sections" element={<SiteSectionsPage />} />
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
