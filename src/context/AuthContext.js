import { createContext, useState, useEffect} from 'react';
import api from '../api/axios';

// Create the context
const AuthContext = createContext(null);

// Provider component — wraps your entire app
export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  // On app load — check if token exists and fetch user
  useEffect(() => {
    async function loadUser() {
      const token = localStorage.getItem('access');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/me/');
        setUser(res.data);
      } catch (err) {
        // Token is invalid or expired — clear it
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, []);

  // Login function — called from Login page
  async function login(username, password) {
    const res = await api.post('/auth/login/', { username, password });
    localStorage.setItem('access',  res.data.access);
    localStorage.setItem('refresh', res.data.refresh);
    // Fetch user info after login
    const userRes = await api.get('/auth/me/');
    setUser(userRes.data);
  }

  // Logout function — called from any page
  function logout() {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    setUser(null);
  }

  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user,   // true if user exists, false if null
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Export the context for useAuth hook
export default AuthContext;