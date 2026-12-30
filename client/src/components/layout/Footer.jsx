import { Link } from "react-router-dom";
import {
  Home,
  ShoppingCart,
  FileText,
  CircleHelp,
  Info,
  Mail,
  Truck,
  RefreshCcw,
  ShieldCheck,
  Headset,
  Leaf,
  ArrowRight,
  Globe,
} from "lucide-react";
import "./Footer.css";

function Footer() {
  const quickLinks = [
    { label: "Home", path: "/", icon: Home },
    { label: "Shop", path: "/shop", icon: ShoppingCart },
    { label: "Blog", path: "/blog", icon: FileText },
    { label: "FAQ", path: "/faq", icon: CircleHelp },
    { label: "About", path: "/about", icon: Info },
    { label: "Contact", path: "/contact", icon: Mail },
  ];

  const supportLinks = [
    { label: "Shipping & Delivery", path: "/contact", icon: Truck },
    { label: "Returns & Refunds", path: "/contact", icon: RefreshCcw },
    { label: "Privacy Policy", path: "/privacy-policy", icon: ShieldCheck },
    { label: "Terms & Conditions", path: "/terms", icon: FileText },
    { label: "Help Center", path: "/faq", icon: Headset },
  ];

  const socialLinks = [
    { label: "Facebook", icon: Globe, url: "#" },
    { label: "Instagram", icon: Globe, url: "#" },
    { label: "YouTube", icon: Globe, url: "#" },
    { label: "TikTok", icon: Globe, url: "#" },
    { label: "Telegram", icon: Globe, url: "#" },
  ];
  const handleNewsletter = (e) => {
    e.preventDefault();
    const email = e.target.email.value.trim();

    if (!email) return;

    // Connect this form to your newsletter API when available.
    alert("Newsletter subscription API is not connected yet.");
  };

  return (
    <footer className="site-footer">
      <div className="footer-decoration footer-decoration-top">
        <Leaf />
      </div>

      <div className="container footer-container">
        {/* MAIN FOOTER */}
        <div className="footer-main">
          {/* BRAND */}
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              FRUITZ<span>.</span>
            </Link>

            <h3>Fresh Fruits. Healthy Life.</h3>

            <p className="footer-brand-description">
              Your trusted online fresh fruit shop. We bring farm-fresh,
              high-quality fruits to your doorstep.
            </p>

            <div className="footer-socials">
              {socialLinks.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.label}
                    href={social.url}
                    aria-label={social.label}
                    title={social.label}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Icon size={20} />
                  </a>
                );
              })}
            </div>
          </div>

          {/* QUICK LINKS */}
          <div className="footer-column">
            <h3 className="footer-heading">Quick Links</h3>

            <div className="footer-heading-line" />

            <ul>
              {quickLinks.map((item) => {
                const Icon = item.icon;

                return (
                  <li key={item.label}>
                    <Link to={item.path}>
                      <Icon size={19} />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* CUSTOMER SERVICE */}
          <div className="footer-column">
            <h3 className="footer-heading">Customer Service</h3>

            <div className="footer-heading-line" />

            <ul>
              {supportLinks.map((item) => {
                const Icon = item.icon;

                return (
                  <li key={item.label}>
                    <Link to={item.path}>
                      <Icon size={19} />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* NEWSLETTER */}
          <div className="footer-newsletter">
            <h3 className="footer-heading">Newsletter</h3>

            <div className="footer-heading-line" />

            <p>Subscribe to get fresh deals, new products and healthy tips.</p>

            <form
              className="footer-newsletter-form"
              onSubmit={handleNewsletter}
            >
              <div className="footer-email-input">
                <Mail size={20} />

                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  aria-label="Email address"
                  required
                />
              </div>

              <button type="submit">
                Subscribe
                <ArrowRight size={19} />
              </button>
            </form>

            {/* BENEFITS */}
            <div className="footer-benefits">
              <div className="footer-benefit">
                <Leaf size={29} />
                <strong>100%</strong>
                <span>Fresh</span>
              </div>

              <div className="footer-benefit">
                <ShieldCheck size={29} />
                <strong>Secure</strong>
                <span>Payment</span>
              </div>

              <div className="footer-benefit">
                <Truck size={29} />
                <strong>Fast</strong>
                <span>Delivery</span>
              </div>
            </div>
          </div>
        </div>

        {/* PAYMENT & COPYRIGHT */}
        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} <strong>FRUITZ.</strong> All rights
            reserved.
          </p>

          <div className="footer-payments">
            <span>We accept:</span>

            <div className="payment-logo payment-visa">VISA</div>
            <div className="payment-logo payment-mastercard">
              <span />
              <span />
            </div>
            <div className="payment-logo payment-aba">ABA</div>
            <div className="payment-logo payment-acleda">ACLEDA</div>
          </div>
        </div>
      </div>

      {/* DECORATIVE FRUITS */}
      <div className="footer-fruit-decoration footer-fruit-left">🍎 🍊</div>

      <div className="footer-fruit-decoration footer-fruit-right">🥭 🍇 🍉</div>
    </footer>
  );
}

export default Footer;
