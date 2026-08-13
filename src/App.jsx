import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SiteProvider } from './context/SiteContext';
import { AuthPage } from './pages/AuthPage';
import { ChatPage } from './pages/ChatPage';

const AppContent = () => {
  const { isAuthenticated } = useAuth();

  return isAuthenticated ? <ChatPage /> : <AuthPage />;
};

export default function App() {
  return (
    <AuthProvider>
      <SiteProvider>
        <AppContent />
      </SiteProvider>
    </AuthProvider>
  );
}
