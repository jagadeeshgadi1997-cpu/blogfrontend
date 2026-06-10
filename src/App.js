import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login        from './pages/Login';
import Posts        from './pages/Posts';
import CreatePost   from './pages/CreatePost';
import PrivateRoute from './components/PrivateRoute';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/posts"
          element={<PrivateRoute><Posts /></PrivateRoute>}
        />
        <Route path="/posts/create"
          element={<PrivateRoute><CreatePost /></PrivateRoute>}
        />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}