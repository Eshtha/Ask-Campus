import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/auth/me')
      .then((result) => setUser(result.data.user))
      .catch(() => {
        localStorage.removeItem('askcampus_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const result = await api('/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
    localStorage.setItem('askcampus_token', result.data.token);
    setUser(result.data.user);
    return result.data.user;
  };

  const register = async (payload) => {
    const result = await api('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
    localStorage.setItem('askcampus_token', result.data.token);
    setUser(result.data.user);
    return result.data.user;
  };

  const logout = async () => {
    try { await api('/auth/logout', { method: 'POST' }); } finally {
      localStorage.removeItem('askcampus_token');
      setUser(null);
    }
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
