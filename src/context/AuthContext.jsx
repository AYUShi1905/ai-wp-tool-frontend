import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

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

  const login = async (email, password) => {
    const res = await authService.login({ email, password });
    if (res?.user) {
      setUser(res.user);
      setIsAuthenticated(true);
    } else {
      const profile = await authService.getCurrentUser();
      setUser(profile);
      setIsAuthenticated(true);
    }
  };

  const signup = async (full_name, email, password, company_name, phone_number) => {
    await authService.register({ full_name, email, password, company_name, phone_number });
    await login(email, password);
  };

  const logout = () => {
    authService.logout();
    setIsAuthenticated(false);
    setUser(null);
  };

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
    <AuthContext.Provider value={{ isAuthenticated, user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
