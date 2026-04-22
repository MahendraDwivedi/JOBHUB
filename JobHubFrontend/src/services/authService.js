import api from './api';

export const login = async (email, password) => {
  try {
    const response = await api.post('/auth/login', { email, password });
    
    // Backend returns token as plain string
    let token = null;
    
    if (typeof response.data === 'string') {
      // Response is a plain string (the JWT token)
      token = response.data;
    } else if (response.data.token) {
      // Response is an object with token property
      token = response.data.token;
    } else if (response.data.accessToken) {
      token = response.data.accessToken;
    } else {
      throw new Error('Invalid response format from server');
    }
    
    if (!token || token.trim() === '') {
      throw new Error('Empty token received');
    }
    
    return token;
  } catch (error) {
    console.error('Login service error:', error);
    throw error;
  }
};

export const register = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};