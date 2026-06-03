import { useState }    from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth          from '../hooks/useAuth';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const { login, isAuthenticated } = useAuth();
  const navigate                   = useNavigate();

  // If already logged in — go straight to posts
  if (isAuthenticated) {
    navigate('/posts');
    return null;
  }

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(username, password);   // ← one line replaces all the old code
      navigate('/posts');
    } catch (err) {
      setError('Invalid username or password');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: '400px', margin: '100px auto', padding: '2rem',
                  border: '1px solid #ddd', borderRadius: '8px' }}>
      <h2 style={{ marginBottom: '1.5rem' }}>Login</h2>

      {error && (
        <p style={{ color: 'red', marginBottom: '1rem' }}>{error}</p>
      )}

      <form onSubmit={handleLogin}>
        <div style={{ marginBottom: '1rem' }}>
          <label>Username</label><br />
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{ width: '100%', padding: '8px', marginTop: '4px' }}
          />
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label>Password</label><br />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: '100%', padding: '8px', marginTop: '4px' }}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{ width: '100%', padding: '10px',
                   background: '#333', color: '#fff',
                   border: 'none', borderRadius: '4px',
                   cursor: loading ? 'not-allowed' : 'pointer' }}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
}