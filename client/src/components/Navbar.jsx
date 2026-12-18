import { Link } from 'react-router-dom';

function Navbar() {
  return (
    <nav>
      <Link to="/" className="logo">
        Keibo
      </Link>

      <div>
        <Link to="/">Home</Link>
        <Link to="/blog">Blog</Link>
      </div>
    </nav>
  );
}

export default Navbar;