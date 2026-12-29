import { Link } from "react-router-dom";
import { MapPin, Phone, Mail } from "lucide-react";
import "./Footer.css";
function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <h2>🍎 FreshFruit</h2>
          <p>
            Fresh fruits, healthy life. Bringing nature's goodness to your home.
          </p>
        </div>

        <div>
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <div>
          <h3>Contact Us</h3>
          <p>
            <MapPin size={16} /> Phnom Penh, Cambodia
          </p>
          <p>
            <Phone size={16} /> +855 XX XXX XXX
          </p>
          <p>
            <Mail size={16} /> hello@freshfruit.com
          </p>
        </div>
      </div>

      <div className="container footer-bottom">
        © {new Date().getFullYear()} FreshFruit. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
