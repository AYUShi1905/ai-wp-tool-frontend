import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { authService } from '../services/authService';
import { Toast } from '../components/common/Toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    if (!message) return;
    const toastId = Date.now() + Math.random().toString(36).substring(2, 6);
    const newToast = { id: toastId, message, type };

    setToasts((prev) => [...prev.slice(-2), newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== toastId));
    }, 3500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Handle session expiry globally
  useEffect(() => {
    const handleUnauthorized = (e) => {
      authService.logout();
      setIsAuthenticated(false);
      setUser(null);
      showToast(e.detail?.message || 'Session expired. Please sign in again.', 'error');
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [showToast]);

  // Check token in localStorage on mount. ZERO API calls made if no token exists!
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('access_token');
      if (!token) {
        setIsAuthenticated(false);
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const currentUser = await authService.getCurrentUser();
        if (currentUser && currentUser.id) {
          setUser(currentUser);
          setIsAuthenticated(true);
        } else {
          authService.logout();
          setIsAuthenticated(false);
          setUser(null);
        }
      } catch (err) {
        console.error('Session check error:', err.message);
        authService.logout();
        setIsAuthenticated(false);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const res = await authService.login({ email, password });
      if (res?.user) {
        setUser(res.user);
      } else {
        const profile = await authService.getCurrentUser();
        setUser(profile);
      }
      setIsAuthenticated(true);
      showToast('Signed in successfully! Welcome back.', 'success');
    } catch (err) {
      showToast(err.message || 'Login failed. Please check your credentials.', 'error');
      throw err;
    }
  }, [showToast]);

  const signup = useCallback(async (full_name, email, password, company_name, phone_number) => {
    try {
      await authService.register({ full_name, email, password, company_name, phone_number });
      await login(email, password);
      showToast('Account created successfully! Welcome.', 'success');
    } catch (err) {
      showToast(err.message || 'Account registration failed.', 'error');
      throw err;
    }
  }, [login, showToast]);

  const logout = useCallback(() => {
    authService.logout();
    setIsAuthenticated(false);
    setUser(null);
    showToast('Signed out successfully.', 'info');
  }, [showToast]);

  const updateProfile = useCallback(async (profileData) => {
    try {
      const updatedUser = await authService.updateProfile(profileData);
      setUser(prev => ({ ...prev, ...(updatedUser || profileData) }));
      showToast('Profile details updated successfully!', 'success');
      return updatedUser;
    } catch (err) {
      showToast(err.message || 'Failed to update profile details.', 'error');
      throw err;
    }
  }, [showToast]);

  const contextValue = useMemo(() => ({
    isAuthenticated,
    user,
    login,
    signup,
    logout,
    updateProfile,
    showToast
  }), [isAuthenticated, user, login, signup, logout, updateProfile, showToast]);

  if (loading) {
    return (
      <div className="h-screen w-screen bg-dark-bg text-white flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium text-slate-300">Checking authentication...</span>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
      <Toast toasts={toasts} onClose={removeToast} />
    </AuthContext.Provider>
  );
};


export const useAuth = () => useContext(AuthContext);
