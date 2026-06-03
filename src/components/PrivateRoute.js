import { Navigate } from 'react-router-dom';
import useAuth       from '../hooks/useAuth';

export default function PrivateRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  // Wait for auth check to complete before deciding
  if (loading) return <p>Loading...</p>;

  // Not authenticated — redirect to login
  if (!isAuthenticated) return <Navigate to="/login" />;

  // Authenticated — show the page
  return children;
}