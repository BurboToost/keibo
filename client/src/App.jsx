import { Routes, Route, Link } from 'react-router-dom'
import { useEffect } from 'react'
import { getPosts } from './api/posts'

import Home from './pages/Home'
import Blog from './pages/Blog'
import NotFound from './pages/NotFound'

function App() {
  return (
    <div>
      {/* Navigation */}
      <nav>
        <Link to="/">Home</Link>
        {' | '}
        <Link to="/blog">Blog</Link>
      </nav>

      {/* Pages */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;
