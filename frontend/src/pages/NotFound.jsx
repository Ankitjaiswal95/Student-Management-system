import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="not-found panel">
      <span>404</span>
      <h1>Page not found</h1>
      <p>The page you’re looking for doesn’t exist or may have moved.</p>
      <Link className="button button--primary" to="/">Back to overview</Link>
    </div>
  );
}
