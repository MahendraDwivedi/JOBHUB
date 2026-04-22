import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import api from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      console.log('Attempting login for:', email);
      
      const response = await api.post('/auth/login', { email, password });
      console.log('Response data:', response.data);
      
      // Handle both response formats: plain string or object with token
      let token = null;
      if (typeof response.data === 'string') {
        token = response.data;
      } else if (response.data.token) {
        token = response.data.token;
      } else {
        token = response.data;
      }
      
      if (!token || token === 'undefined' || token === 'null') {
        throw new Error('No token received from server');
      }
      
      console.log('Token received, length:', token.length);
      
      // Store token
      localStorage.setItem('token', token);
      
      // Update auth context
      const { role } = await login(email, password);
      
      // Show success toast
      if (role === 'ROLE_USER') {
        showToast('Welcome back! You have successfully logged in as Candidate.', 'success');
        navigate('/jobs');
      } else {
        showToast('Welcome back! You have successfully logged in as Recruiter.', 'success');
        navigate('/recruiter/dashboard');
      }
      
    } catch (error) {
      console.error('Login error:', error);
      
      let errorMessage = 'Login failed. ';
      
      if (error.code === 'ERR_NETWORK') {
        errorMessage = 'Cannot connect to server. Please check if backend is running on port 8080.';
      } else if (error.response?.status === 401) {
        errorMessage = 'Invalid email or password. Please try again.';
      } else if (error.response?.status === 404) {
        errorMessage = 'User not found. Please register first.';
      } else if (error.response?.status === 500) {
        errorMessage = 'Server error. Please try again later.';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message === 'No token received from server') {
        errorMessage = 'Authentication failed. Please try again.';
      } else {
        errorMessage = 'Login failed. Please check your credentials.';
      }
      
      showToast(errorMessage, 'error');
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <h2 className="text-3xl font-bold text-center mb-8">Welcome Back!</h2>
        <p className="text-center text-gray-600 mb-6">Please login to your account</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-gray-700 mb-2">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              required
              placeholder="user@example.com"
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
              required
              placeholder="••••••••"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="text-center mt-4 text-gray-600">
          Don't have an account? <Link to="/register" className="text-blue-600 hover:underline">Register here</Link>
        </p>
      </div>
    </div>
  );
}