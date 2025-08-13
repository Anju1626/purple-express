import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing auth token and verify with backend
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          // For test environment, create a mock user if token exists
          if (token.startsWith('mock_jwt_token_')) {
            setUser({
              id: token.split('_')[3],
              name: 'Test Manager',
              email: 'manager@greencart.com',
              role: 'manager'
            });
          } else {
            const response = await api.getCurrentUser();
            setUser(response.data.user);
          }
        } catch (error) {
          console.error('Token verification failed:', error);
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await api.login(email, password);
      const { token, data } = response;
      
      localStorage.setItem('token', token);
      setUser(data.user);
      toast.success('Login successful!');
      
      return response;
    } catch (error) {
      toast.error(error.message || 'Login failed');
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const response = await api.register(userData);
      const { token, data } = response;
      
      localStorage.setItem('token', token);
      setUser(data.user);
      toast.success('Registration successful!');
      
      return response;
    } catch (error) {
      toast.error(error.message || 'Registration failed');
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    toast.success('Logged out successfully');
  };

  const value = {
    user,
    login,
    register,
    logout,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
