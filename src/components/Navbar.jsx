import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { getBusiness } from "../services/businessService";
import "./Navbar.css";

function Navbar() {
  const { cartCount } = useCart();
  const [business, setBusiness] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        const data = await getBusiness();
        setBusiness(data);
      } catch (error) {
        console.error("Failed to load business information:", error);
      }
    };

    fetchBusiness();
  }, []);

  return (
    <header className="site-header">
      <div className="announcement-bar">
        <span aria-hidden="true">✦</span> A good day to find something lovely
        <span aria-hidden="true">✦</span>
      </div>
      <nav className="navbar" aria-label="Main navigation">
        <div className="navbar-container">
          <Link
            to="/"
            className="navbar-logo"
            onClick={() => setMenuOpen(false)}
          >
            {business?.logo?.url && (
              <img
                src={business.logo.url}
                alt={business.businessName || "Business logo"}
                className="navbar-business-logo"
              />
            )}
            <span>{business?.businessName || "Your business store"}</span>
          </Link>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
          >
            <span className="menu-toggle-lines" aria-hidden="true">
              <span />
              <span />
            </span>
            <span>{menuOpen ? "Close" : "Menu"}</span>
          </button>

          <div
            id="primary-navigation"
            className={`navbar-links${menuOpen ? " menu-open" : ""}`}
          >
            <NavLink to="/" onClick={() => setMenuOpen(false)}>Home</NavLink>

            <NavLink to="/products" onClick={() => setMenuOpen(false)}>
              Shop all
            </NavLink>

            <NavLink
              to="/cart"
              className="cart-link"
              aria-label={`Shopping bag, ${cartCount} items`}
              onClick={() => setMenuOpen(false)}
            >
              <span aria-hidden="true">Bag</span>
              <span className="cart-badge">{cartCount}</span>
            </NavLink>
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
