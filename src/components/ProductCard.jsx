import { Link } from "react-router-dom";

function ProductCard({ product }) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(price);
  };

  return (
    <article className="product-card">
      <div className="product-card-image-wrap">
        <Link
          to={`/products/${product._id}`}
          className="product-image-link"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.images?.[0]?.url || "/placeholder.png"}
            alt={product.images?.[0]?.altText || product.name}
            className="product-image"
          />
        </Link>
        {product.featured && <span className="product-badge">A favorite</span>}
        {product.category && (
          <span className="product-category-badge">{product.category}</span>
        )}
      </div>

      <div className="product-info">
        <h3>
          <Link to={`/products/${product._id}`}>{product.name}</Link>
        </h3>

        <p className="product-description">
          {product.shortDescription || product.description}
        </p>

        <div className="product-card-bottom">
          <h4 className="product-price">{formatPrice(product.price)}</h4>

          <Link to={`/products/${product._id}`} className="view-product-button">
            Discover <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
