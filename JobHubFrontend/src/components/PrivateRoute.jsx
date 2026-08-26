import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

export default function PrivateRoute({ allowedRoles }) {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If roles are specified and user's role is not allowed
  if (allowedRoles && allowedRoles.length > 0) {
    // Check if user's role matches any allowed role
    const hasRequiredRole = allowedRoles.some(allowedRole => {
      // Handle both formats (with or without ROLE_ prefix)
      const userRole = role?.startsWith('ROLE_') ? role : `ROLE_${role}`;
      const requiredRole = allowedRole.startsWith('ROLE_') ? allowedRole : `ROLE_${allowedRole}`;
      return userRole === requiredRole;
    });
    
    if (!hasRequiredRole) {
      // Redirect to appropriate dashboard based on role
      if (role?.includes('RECRUITER')) {
        return <Navigate to="/recruiter/dashboard" replace />;
      } else {
        return <Navigate to="/jobs" replace />;
      }
    }
  }

  // All checks passed, render the child routes
  return <Outlet />;
} 