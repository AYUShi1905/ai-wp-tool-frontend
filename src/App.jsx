import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SiteProvider } from './context/SiteContext';
import { ChatLayout } from './components/layout/ChatLayout';

// Lazy-loaded route components for optimized bundle splitting
const AuthPage = lazy(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })));
const ChatPage = lazy(() => import('./pages/ChatPage').then((m) => ({ default: m.ChatPage })));
const SiteManagementPage = lazy(() => import('./pages/SiteManagementPage').then((m) => ({ default: m.SiteManagementPage })));
const SiteSectionsPage = lazy(() => import('./pages/SiteSectionsPage').then((m) => ({ default: m.SiteSectionsPage })));
const SiteBackupsPage = lazy(() => import('./pages/SiteBackupsPage').then((m) => ({ default: m.SiteBackupsPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));

// Lightweight Workspace Page Loader
const PageLoader = () => (
  <div className="flex-1 h-full w-full flex items-center justify-center bg-[#F7F5F0] dark:bg-dark-bg text-slate-900 dark:text-slate-100 transition-colors duration-150">
    <div className="flex items-center gap-3">
      <div className="w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Loading workspace...</span>
    </div>
  </div>
);


// Fullscreen Auth Verification Loading Screen
const AuthLoadingScreen = () => (
  <div className="h-screen w-screen bg-[#F7F5F0] dark:bg-dark-bg text-slate-900 dark:text-slate-100 flex items-center justify-center transition-colors duration-150">
    <div className="flex items-center gap-3">
      <div className="w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Checking authentication...</span>
    </div>
  </div>
);

// Protected Route Guard
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <AuthLoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

// Public Route Guard (Redirects to /chat if already authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <AuthLoadingScreen />;
  }

  if (isAuthenticated) {
    const from = location.state?.from?.pathname || '/chat';
    return <Navigate to={from} replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Suspense fallback={<PageLoader />}>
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
    </Suspense>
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
