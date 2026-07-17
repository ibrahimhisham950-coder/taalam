import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';

const AuthContext = createContext(null);

function readStoredAuth() {
  if (typeof window === 'undefined') {
    return { user: null, token: null };
  }

  try {
    const storedUser = localStorage.getItem('auth_user');
    const storedToken = localStorage.getItem('auth_token');
    const legacyUser = localStorage.getItem('user');

    const parsedUser = storedUser ? JSON.parse(storedUser) : legacyUser ? JSON.parse(legacyUser) : null;
    const parsedToken = storedToken || parsedUser?.accessToken || parsedUser?.token || null;

    return { user: parsedUser, token: parsedToken };
  } catch (error) {
    console.warn('Unable to restore auth state:', error);
    return { user: null, token: null };
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredAuth().user);
  const [token, setToken] = useState(() => readStoredAuth().token);

  useEffect(() => {
    if (token) {
      localStorage.setItem('auth_token', token);
    } else {
      localStorage.removeItem('auth_token');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('auth_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('auth_user');
      localStorage.removeItem('user');
    }
  }, [user]);

  const login = (userData, authToken) => {
    const normalizedUser = {
      ...userData,
      role: userData?.role || 'student',
      accessToken: authToken || userData?.accessToken || userData?.token || null,
    };

    setUser(normalizedUser);
    setToken(authToken || normalizedUser.accessToken || null);
    return normalizedUser;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  const value = useMemo(() => ({
    user,
    token,
    isAuthenticated: Boolean(token || user),
    login,
    logout,
  }), [user, token]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
