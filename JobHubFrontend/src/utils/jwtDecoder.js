import { jwtDecode } from 'jwt-decode';

export const decodeToken = (token) => {
  try {
    if (!token || typeof token !== 'string') {
      throw new Error('No valid token provided');
    }
    
    // Clean the token
    let cleanToken = token.trim();
    if (cleanToken.startsWith('"') && cleanToken.endsWith('"')) {
      cleanToken = cleanToken.slice(1, -1);
    }
    
    // Check token format
    const parts = cleanToken.split('.');
    if (parts.length !== 3) {
      console.error('Invalid token format. Parts:', parts.length);
      throw new Error('Invalid token format');
    }
    
    // Decode the token
    const decoded = jwtDecode(cleanToken);
    console.log('Decoded token contents:', decoded);
    
    // Extract user information - try different possible field names
    const email = decoded.sub || decoded.email || decoded.username;
    const userId = decoded.userId || decoded.id || decoded.user_id || decoded.jti;
    const userRole = decoded.role || decoded.roles || decoded.authorities;
    
    // Handle role if it's an array or object
    let role = null;
    if (userRole) {
      if (Array.isArray(userRole) && userRole.length > 0) {
        role = userRole[0];
        if (typeof role === 'object' && role.authority) {
          role = role.authority;
        }
      } else if (typeof userRole === 'string') {
        role = userRole;
      } else if (typeof userRole === 'object' && userRole.authority) {
        role = userRole.authority;
      }
    }
    
    if (!email) {
      console.warn('No email/sub found in token, using placeholder');
    }
    
    if (!role) {
      console.warn('No role found in token. Available fields:', Object.keys(decoded));
      // Default role based on context or throw error
      throw new Error('Token missing role information');
    }
    
    return {
      sub: email,
      role: role,
      userId: userId || 'unknown',
      exp: decoded.exp,
      raw: decoded // Keep raw for debugging
    };
  } catch (error) {
    console.error('Token decode error:', error.message);
    throw new Error('Invalid token: ' + error.message);
  }
};

export const isTokenExpired = (token) => {
  try {
    const decoded = decodeToken(token);
    if (!decoded.exp) return false;
    return decoded.exp < Date.now() / 1000;
  } catch {
    return true;
  }
};
