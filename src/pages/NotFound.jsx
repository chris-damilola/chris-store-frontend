import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="not-found-page">
      <h1>404</h1>

      <h2>Oops! Page Not Found</h2>

      <p>The page you're looking for doesn't exist or may have been moved.</p>

      <div className="not-found-buttons">
        <Link to="/" className="not-found-home">
          Back to Home
        </Link>

        <Link to="/products" className="not-found-products">
          Browse Products
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
