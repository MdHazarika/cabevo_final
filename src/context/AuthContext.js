import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    const savedRole = localStorage.getItem('role');

    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
      setRole(savedRole);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setLoading(false);
  }, []);

  const login = async (email, password, userType = 'customer') => {
    try {
      const endpoint = userType === 'driver' ? '/auth/driver/login' : 
                       userType === 'admin' ? '/auth/admin/login' : '/auth/login';
      
      const response = await axios.post(`${process.env.REACT_APP_API_URL}${endpoint}`, {
        email,
        password
      });

      const { token, user: userData, driver } = response.data;
      const userDataToStore = userType === 'driver' ? driver : userData;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userDataToStore));
      localStorage.setItem('role', userType);
      
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(userDataToStore);
      setRole(userType);

      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Login failed' 
      };
    }
  };

  const register = async (userData, userType = 'customer') => {
    try {
      const endpoint = userType === 'driver' ? '/auth/driver/register' : '/auth/register';
      const response = await axios.post(`${process.env.REACT_APP_API_URL}${endpoint}`, userData);

      const { token, user, driver } = response.data;
      const userDataToStore = userType === 'driver' ? driver : user;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userDataToStore));
      localStorage.setItem('role', userType);
      
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(userDataToStore);
      setRole(userType);

      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Registration failed' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    setRole(null);
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  return (
    <AuthContext.Provider value={{ user, loading, role, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};
