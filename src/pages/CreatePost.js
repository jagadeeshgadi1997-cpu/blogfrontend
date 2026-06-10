import { useState, useEffect } from 'react';
import { useNavigate }          from 'react-router-dom';
import api                      from '../api/axios';
import useAuth                  from '../hooks/useAuth';

export default function CreatePost() {
  const { user } = useAuth();
  const navigate  = useNavigate();

  const [formData,    setFormData]    = useState({
    title:        '',
    slug:         '',
    content:      '',
    author:       '',
    category:     '',
    is_published: false,
  });
  const [authors,    setAuthors]    = useState([]);
  const [categories, setCategories] = useState([]);
  const [error,      setError]      = useState('');
  const [loading,    setLoading]    = useState(false);

  // Redirect non-admin users
  useEffect(() => {
    if (user && !user.is_staff) {
      navigate('/posts');
    }
  }, [user, navigate]);

  // Load authors and categories for dropdowns
  useEffect(() => {
    async function loadOptions() {
      try {
        const [authRes, catRes] = await Promise.all([
          api.get('/authors/'),
          api.get('/categories/'),
        ]);
        setAuthors(authRes.data);
        setCategories(catRes.data);
      } catch (err) {
        setError('Failed to load form options');
      }
    }
    loadOptions();
  }, []);

  // Auto-generate slug from title
  function handleTitleChange(e) {
    const title = e.target.value;
    const slug  = title.toLowerCase()
                       .replace(/[^a-z0-9]+/g, '-')
                       .replace(/(^-|-$)/g, '');
    setFormData({ ...formData, title, slug });
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.post('/posts/', formData);
      navigate('/posts');
    } catch (err) {
      setError(
        err.response?.data
          ? JSON.stringify(err.response.data)
          : 'Failed to create post'
      );
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = {
    width: '100%', padding: '8px',
    marginTop: '4px', marginBottom: '1rem',
    border: '1px solid #ddd', borderRadius: '4px',
    fontSize: '14px',
  };

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between',
                    alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Create New Post</h1>
        <button
          onClick={() => navigate('/posts')}
          style={{ padding: '8px 16px', background: '#666',
                   color: '#fff', border: 'none',
                   borderRadius: '4px', cursor: 'pointer' }}
        >
          ← Back
        </button>
      </div>

      {error && (
        <p style={{ color: 'red', marginBottom: '1rem',
                    padding: '10px', background: '#fee',
                    borderRadius: '4px' }}>{error}</p>
      )}

      <form onSubmit={handleSubmit}>
        <div>
          <label>Title</label>
          <input
            type="text" name="title"
            value={formData.title}
            onChange={handleTitleChange}
            required style={inputStyle}
          />
        </div>

        <div>
          <label>Slug (auto-generated)</label>
          <input
            type="text" name="slug"
            value={formData.slug}
            onChange={handleChange}
            required style={{ ...inputStyle, background: '#f9f9f9' }}
          />
        </div>

        <div>
          <label>Content</label>
          <textarea
            name="content"
            value={formData.content}
            onChange={handleChange}
            required rows={10}
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </div>

        <div>
          <label>Author</label>
          <select
            name="author"
            value={formData.author}
            onChange={handleChange}
            required style={inputStyle}
          >
            <option value="">Select author</option>
            {authors.map(a => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label>Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required style={inputStyle}
          >
            <option value="">Select category</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label>
            <input
              type="checkbox" name="is_published"
              checked={formData.is_published}
              onChange={handleChange}
              style={{ marginRight: '8px' }}
            />
            Publish immediately
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ width: '100%', padding: '12px',
                   background: '#333', color: '#fff',
                   border: 'none', borderRadius: '4px',
                   fontSize: '16px',
                   cursor: loading ? 'not-allowed' : 'pointer' }}
        >
          {loading ? 'Creating...' : 'Create Post'}
        </button>
      </form>
    </div>
  );
}