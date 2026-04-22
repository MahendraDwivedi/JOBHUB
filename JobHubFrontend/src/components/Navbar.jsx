import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-2xl font-bold text-blue-600">
            JobPortal
          </Link>
          
          <div className="flex items-center space-x-4">
            {!isAuthenticated ? (
              <>
                <Link to="/login" className="text-gray-600 hover:text-blue-600">Login</Link>
                <Link to="/register" className="btn-primary">Register</Link>
              </>
            ) : (
              <>
                {role === 'ROLE_USER' && (
                  <>
                    <Link to="/jobs" className="text-gray-600 hover:text-blue-600">Jobs</Link>
                    <Link to="/applications" className="text-gray-600 hover:text-blue-600">Applications</Link>
                    <Link to="/profile" className="text-gray-600 hover:text-blue-600">Profile</Link>
                  </>
                )}
                {role === 'ROLE_RECRUITER' && (
                  <>
                    <Link to="/recruiter/dashboard" className="text-gray-600 hover:text-blue-600">Dashboard</Link>
                    <Link to="/recruiter/jobs" className="text-gray-600 hover:text-blue-600">My Jobs</Link>
                  </>
                )}
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-gray-500">{user?.email}</span>
                  <button onClick={handleLogout} className="btn-secondary text-sm">
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}