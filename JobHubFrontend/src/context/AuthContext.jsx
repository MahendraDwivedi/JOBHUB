import { createContext, useContext, useState, useEffect } from 'react';
import { login as loginService, register as registerService } from '../services/authService';
import { decodeToken } from '../utils/jwtDecoder';
import { debugToken } from '../utils/debugToken';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token && token !== 'undefined' && token !== 'null' && token.trim() !== '') {
      try {
        console.log('Loading existing token...');
        const decoded = decodeToken(token);
        console.log('Decoded user:', decoded);
        setUser({ email: decoded.sub, id: decoded.userId });
        setRole(decoded.role);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Token decode error on load:', error);
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      console.log('Attempting login for:', email);
      
      // Get token from login service
      const token = await loginService(email, password);
      console.log('Token received, length:', token?.length);
      
      if (!token || token === 'undefined' || token === 'null') {
        throw new Error('No valid token received');
      }
      
      // Debug the token contents
      console.log('Debugging token...');
      const debugged = debugToken(token);
      console.log('Token debug result:', debugged);
      
      // Store token
      localStorage.setItem('token', token);
      
      // Decode token
      const decoded = decodeToken(token);
      console.log('Decoded token:', decoded);
      
      // Set user state
      setUser({ email: decoded.sub, id: decoded.userId });
      setRole(decoded.role);
      setIsAuthenticated(true);
      
      console.log('Login successful, role:', decoded.role);
      return { role: decoded.role };
    } catch (error) {
      console.error('Login error:', error);
      localStorage.removeItem('token');
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      localStorage.removeItem('token');
      return await registerService(userData);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setRole(null);
    setIsAuthenticated(false);
  };

  const value = {
    user,
    role,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}