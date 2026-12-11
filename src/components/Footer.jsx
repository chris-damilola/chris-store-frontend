import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getBusiness } from "../services/businessService";

function Footer() {
  const [business, setBusiness] = useState(null);

  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        const data = await getBusiness();
        setBusiness(data);
      } catch (error) {
        console.error("Failed to load footer business information:", error);
      }
    };

    fetchBusiness();
  }, []);

  const businessName = business?.businessName || "Your Business Store";

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <h3>{businessName}</h3>
          <p>
            {business?.description ||
              "Thoughtful finds, a little everyday joy, and a collection worth exploring."}
          </p>
          <div className="footer-socials">
            {business?.socialLinks?.instagram && (
              <a
                href={business.socialLinks.instagram}
                target="https://www.instagram.com/chris_luxurywears_"
                rel="noopener noreferrer"
              >
                Instagram <span aria-hidden="true">↗</span>
              </a>
            )}

            {business?.socialLinks?.facebook && (
              <a
                href={business.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
              >
                Facebook <span aria-hidden="true">↗</span>
              </a>
            )}

            {business?.socialLinks?.tiktok && (
              <a
                href={business.socialLinks.tiktok}
                target="_blank"
                rel="noopener noreferrer"
              >
                TikTok <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>

        <div className="footer-links">
          <h4>Explore</h4>
          <Link to="/">Home</Link>
          <Link to="/products">Shop all</Link>
          <Link to="/cart">Your shopping bag</Link>
        </div>

        <div className="footer-contact">
          <h4>Let’s keep in touch</h4>
          {business?.email && (
            <a href={`mailto:${business.email}`}>{business.email}</a>
          )}
          {business?.phone && (
            <a href={`tel:${business.phone}`}>{business.phone}</a>
          )}
          {business?.whatsappNumber && (
            <p>WhatsApp: {business.whatsappNumber}</p>
          )}
          {business?.address && <p>{business.address}</p>}
          {!business?.email &&
            !business?.phone &&
            !business?.whatsappNumber &&
            !business?.address && (
              <p>We’d love to help you find your next favorite.</p>
            )}
        </div>

        <div className="footer-bottom">
          <p>
            &copy; {new Date().getFullYear()} {businessName}. Made with care.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
