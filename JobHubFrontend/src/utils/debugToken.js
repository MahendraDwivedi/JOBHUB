import { jwtDecode } from 'jwt-decode';

export const debugToken = (token) => {
  try {
    // Clean the token
    let cleanToken = token;
    if (typeof token === 'string') {
      cleanToken = token.trim();
      if (cleanToken.startsWith('"') && cleanToken.endsWith('"')) {
        cleanToken = cleanToken.slice(1, -1);
      }
    }
    
    // Split to check format
    const parts = cleanToken.split('.');
    console.log('Token parts count:', parts.length);
    
    if (parts.length !== 3) {
      console.error('Invalid token format - expected 3 parts, got', parts.length);
      return { error: 'Invalid token format' };
    }
    
    // Decode
    const decoded = jwtDecode(cleanToken);
    
    return {
      success: true,
      header: JSON.parse(atob(parts[0])),
      payload: decoded,
      allFields: Object.keys(decoded),
      hasSub: !!decoded.sub,
      hasEmail: !!decoded.email,
      hasRole: !!decoded.role,
      hasUserId: !!(decoded.userId || decoded.id),
      rawToken: cleanToken.substring(0, 100) + '...' // First 100 chars
    };
  } catch (error) {
    console.error('Debug decode error:', error);
    return { error: error.message };
  }
};