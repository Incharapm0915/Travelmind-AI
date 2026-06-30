import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('travelmind_token');
    if (!token) { setLoading(false); return; }
    try {
      const data = await authAPI.getMe();
      setUser(data.user);
    } catch {
      localStorage.removeItem('travelmind_token');
      localStorage.removeItem('travelmind_user');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUser(); }, [loadUser]);

  const login = async (email, password) => {
    const data = await authAPI.login({ email, password });
    localStorage.setItem('travelmind_token', data.token);
    setUser(data.user);
    toast.success(`Welcome back, ${data.user.name.split(' ')[0]}! ✈️`);
    return data;
  };

  const register = async (name, email, password) => {
    const data = await authAPI.register({ name, email, password });
    localStorage.setItem('travelmind_token', data.token);
    setUser(data.user);
    toast.success(`Welcome to TravelMind AI, ${data.user.name.split(' ')[0]}! 🌍`);
    return data;
  };

  const googleLogin = async (credential) => {
    const data = await authAPI.googleAuth({ credential });
    localStorage.setItem('travelmind_token', data.token);
    setUser(data.user);
    toast.success(`Welcome, ${data.user.name.split(' ')[0]}! ✈️`);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('travelmind_token');
    setUser(null);
    toast.success('Logged out successfully.');
  };

  const updateUser = (updates) => setUser(prev => ({ ...prev, ...updates }));

  return (
    <AuthContext.Provider value={{ user, loading, login, register, googleLogin, logout, updateUser, loadUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
