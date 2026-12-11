import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import { getBusiness } from "../services/businessService";
import { getProducts } from "../services/productService";

function Home() {
  const [business, setBusiness] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const handleSearch = (event) => {
    event.preventDefault();

    if (searchTerm.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [businessData, productResponse] = await Promise.all([
          getBusiness(),
          getProducts({ page: 1, limit: 50 }),
        ]);

        setBusiness(businessData);

        const productList = Array.isArray(productResponse)
          ? productResponse
          : Array.isArray(productResponse.data)
            ? productResponse.data
            : Array.isArray(productResponse.products)
              ? productResponse.products
              : [];

        const availableProducts = productList.filter(
          (product) => product.status === "active",
        );

        setProducts(availableProducts.slice(0, 4));
      } catch (fetchError) {
        console.error("Failed to load homepage:", fetchError);
        setError("Unable to load store information. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  if (loading) {
    return <p className="store-message">Loading store information...</p>;
  }

  if (error) {
    return <p className="store-message store-message-error">{error}</p>;
  }

  const heroProduct = products[0];

  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="eyebrow-dot" />
            {business?.businessName || "A little something special"}
          </p>

          <h1>
            Good things.
            <br />
            <span>Great finds.</span>
            <br />
            All yours.
          </h1>

          <p className="business-description">
            {business?.description ||
              "Find something you'll love in our thoughtfully gathered collection."}
          </p>

          <div className="hero-actions">
            <Link to="/products" className="shop-button">
              Explore the collection <span aria-hidden="true">↗</span>
            </Link>
            <span className="hero-note">Your next favorite is waiting.</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-shape hero-shape-one" />
          <div className="hero-shape hero-shape-two" />
          {heroProduct?.images?.[0]?.url ? (
            <div className="hero-product-card">
              <img
                src={heroProduct.images[0].url}
                alt={heroProduct.images[0].altText || heroProduct.name}
              />
              <div className="hero-product-caption">
                <span>Picked for you</span>
                <strong>{heroProduct.name}</strong>
              </div>
            </div>
          ) : business?.logo?.url ? (
            <div className="hero-logo-card">
              <img
                src={business.logo.url}
                alt={`${business.businessName} logo`}
                className="business-logo"
              />
              <span>{business.businessName}</span>
            </div>
          ) : (
            <div className="hero-illustration" aria-hidden="true">
              <span className="hero-sparkle sparkle-one">✳</span>
              <span className="hero-sparkle sparkle-two">✦</span>
              <span className="hero-circle" />
              <span className="hero-orbit">GOOD THINGS LIVE HERE</span>
            </div>
          )}
          <div className="hero-sticker" aria-hidden="true">
            <span>Made for</span>
            <strong>you!</strong>
          </div>
        </div>
      </section>

      <section className="home-search-section" aria-label="Find a product">
        <div className="search-intro">
          <span className="search-icon" aria-hidden="true">
            ⌕
          </span>
          <div>
            <strong>Looking for something?</strong>
            <span>Search the collection and find your kind of lovely.</span>
          </div>
        </div>
        <form onSubmit={handleSearch} className="home-search-form">
          <input
            type="search"
            aria-label="Search for products"
            placeholder="Try a product name or category"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <button type="submit">
            Search <span aria-hidden="true">→</span>
          </button>
        </form>
      </section>

      <section className="shopping-steps" aria-label="How shopping works">
        <div className="shopping-step">
          <span className="step-number">01</span>
          <div>
            <strong>Find your favorite</strong>
            <span>Browse pieces picked with care.</span>
          </div>
        </div>
        <div className="shopping-step">
          <span className="step-number">02</span>
          <div>
            <strong>Make it yours</strong>
            <span>Choose your options and add to cart.</span>
          </div>
        </div>
        <div className="shopping-step">
          <span className="step-number">03</span>
          <div>
            <strong>Order directly</strong>
            <span>Confirm your order with us on WhatsApp.</span>
          </div>
        </div>
      </section>

      <section className="featured-products-section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">A few favorites</p>
            <h2>Good picks, just for you.</h2>
            <p>Take a look at what’s waiting in our collection.</p>
          </div>
          <Link to="/products" className="view-all-products-button">
            See everything <span aria-hidden="true">↗</span>
          </Link>
        </div>

        {products.length > 0 ? (
          <div className="products-grid">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <p className="empty-products">
            No products are available at the moment. Please check back soon.
          </p>
        )}
      </section>
    </div>
  );
}

export default Home;
