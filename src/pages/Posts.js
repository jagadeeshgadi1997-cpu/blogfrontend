import { useEffect, useState } from 'react';
import { useNavigate }          from 'react-router-dom';
import api                      from '../api/axios';
import useAuth                  from '../hooks/useAuth';

export default function Posts() {
  const [posts,   setPosts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  const { user, logout } = useAuth();
  const navigate          = useNavigate();

  useEffect(() => {
    async function loadPosts() {
      try {
        const res = await api.get('/posts/');
        setPosts(res.data);
      } catch (err) {
        setError('Failed to load posts');
      } finally {
        setLoading(false);
      }
    }
    loadPosts();
  }, []);

  function handleLogout() {
    logout();            // ← one line replaces all the old code
    navigate('/login');
  }

  if (loading) return <p style={{ padding: '2rem' }}>Loading...</p>;
  if (error)   return <p style={{ padding: '2rem', color: 'red' }}>{error}</p>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>

      {/* Header */}
     {/* Header */}
<div style={{ display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', marginBottom: '2rem' }}>
  <h1>Blog Posts</h1>
  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
    {user && (
      <span style={{ color: '#666' }}>
        Hello, <strong>{user.username}</strong>
        {user.is_staff && ' (Admin)'}
      </span>
    )}
    {user?.is_staff && (
      <button
        onClick={() => navigate('/posts/create')}
        style={{ padding: '8px 16px', background: '#333',
                 color: '#fff', border: 'none',
                 borderRadius: '4px', cursor: 'pointer' }}
      >
        + New Post
      </button>
    )}
    <button
      onClick={handleLogout}
      style={{ padding: '8px 16px', background: '#888',
               color: '#fff', border: 'none',
               borderRadius: '4px', cursor: 'pointer' }}
    >
      Logout
    </button>
  </div>
</div>

      {/* Posts */}
      {posts.length === 0 ? (
        <p>No posts found.</p>
      ) : (
        posts.map((post) => (
          <div key={post.id}
               style={{ border: '1px solid #ddd', borderRadius: '8px',
                        padding: '1.5rem', marginBottom: '1rem' }}>
            <h2 style={{ marginBottom: '0.5rem' }}>{post.title}</h2>
            <p style={{ color: '#666', fontSize: '14px', marginBottom: '0.75rem' }}>
              By {post.author} · {post.category} ·{' '}
              {new Date(post.created_at).toLocaleDateString()}
            </p>
            <p style={{ lineHeight: '1.6', color: '#444' }}>
              {post.content.substring(0, 200)}...
            </p>
          </div>
        ))
      )}
    </div>
  );
}