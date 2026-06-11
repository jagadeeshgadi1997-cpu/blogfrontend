import { useEffect, useState, useCallback } from 'react';
import { useNavigate }                        from 'react-router-dom';
import api                                    from '../api/axios';
import useAuth                                from '../hooks/useAuth';

export default function Posts() {
  const [posts,      setPosts]      = useState([]);
  const [pagination, setPagination] = useState(null);
  const [categories, setCategories] = useState([]);
  const [search,     setSearch]     = useState('');
  const [category,   setCategory]   = useState('');
  const [page,       setPage]       = useState(1);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');

  const { user, logout } = useAuth();
  const navigate          = useNavigate();

  // Load categories for filter dropdown
  useEffect(() => {
    api.get('/categories/').then(res => setCategories(res.data));
  }, []);

  // Load posts whenever search, category or page changes
  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search)   params.append('search',   search);
      if (category) params.append('category', category);
      if (page > 1) params.append('page',     page);

      const res = await api.get(`/posts/?${params.toString()}`);
      setPosts(res.data.posts);
      setPagination(res.data.pagination);
    } catch (err) {
      setError('Failed to load posts');
    } finally {
      setLoading(false);
    }
  }, [search, category, page]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  // Reset to page 1 when search or category changes
  function handleSearch(e) {
    setSearch(e.target.value);
    setPage(1);
  }

  function handleCategory(e) {
    setCategory(e.target.value);
    setPage(1);
  }

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between',
                    alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1>Blog Posts</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {user && (
            <span style={{ color: '#666', fontSize: '14px' }}>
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

      {/* ── Search and Filter ── */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <input
          type="text"
          placeholder="Search posts..."
          value={search}
          onChange={handleSearch}
          style={{ flex: 1, padding: '8px 12px',
                   border: '1px solid #ddd', borderRadius: '4px',
                   fontSize: '14px' }}
        />
        <select
          value={category}
          onChange={handleCategory}
          style={{ padding: '8px 12px', border: '1px solid #ddd',
                   borderRadius: '4px', fontSize: '14px',
                   minWidth: '150px' }}
        >
          <option value="">All categories</option>
          {categories.map(c => (
            <option key={c.id} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* ── Results info ── */}
      {pagination && (
        <p style={{ color: '#666', fontSize: '13px', marginBottom: '1rem' }}>
          {pagination.total_posts} post{pagination.total_posts !== 1 ? 's' : ''} found
          {search && ` for "${search}"`}
          {category && ` in ${category}`}
        </p>
      )}

      {/* ── Posts list ── */}
      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p style={{ color: 'red' }}>{error}</p>
      ) : posts.length === 0 ? (
        <p style={{ color: '#666', padding: '2rem', textAlign: 'center' }}>
          No posts found.
        </p>
      ) : (
        posts.map((post) => (
          <div key={post.id}
               style={{ border: '1px solid #ddd', borderRadius: '8px',
                        padding: '1.5rem', marginBottom: '1rem' }}>
            <h2 style={{ marginBottom: '0.5rem' }}>{post.title}</h2>
            <p style={{ color: '#666', fontSize: '13px',
                        marginBottom: '0.75rem' }}>
              By {post.author} · {post.category} ·{' '}
              {new Date(post.created_at).toLocaleDateString()}
            </p>
            <p style={{ lineHeight: '1.6', color: '#444' }}>
              {post.content.substring(0, 200)}
              {post.content.length > 200 ? '...' : ''}
            </p>
          </div>
        ))
      )}

      {/* ── Pagination ── */}
      {pagination && pagination.total_pages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center',
                      alignItems: 'center', gap: '1rem',
                      marginTop: '2rem' }}>
          <button
            onClick={() => setPage(p => p - 1)}
            disabled={!pagination.has_previous}
            style={{ padding: '8px 16px',
                     background: pagination.has_previous ? '#333' : '#ccc',
                     color: '#fff', border: 'none',
                     borderRadius: '4px',
                     cursor: pagination.has_previous ? 'pointer' : 'not-allowed' }}
          >
            ← Previous
          </button>

          <span style={{ color: '#666', fontSize: '14px' }}>
            Page {pagination.current_page} of {pagination.total_pages}
          </span>

          <button
            onClick={() => setPage(p => p + 1)}
            disabled={!pagination.has_next}
            style={{ padding: '8px 16px',
                     background: pagination.has_next ? '#333' : '#ccc',
                     color: '#fff', border: 'none',
                     borderRadius: '4px',
                     cursor: pagination.has_next ? 'pointer' : 'not-allowed' }}
          >
            Next →
          </button>
        </div>
      )}

    </div>
  );
}