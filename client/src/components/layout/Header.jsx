
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingCart,
  Search,
  Menu,
  X,
  Home,
  Store,
  Info,
  Phone,
  BookOpen,
  CircleHelp,
} from "lucide-react";

import { useCart } from "../../context/CartContext";
import SearchModal from "../search/SearchModal";

import "./Header.css";

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const { cartCount } = useCart();

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const openSearch = () => {
    setMenuOpen(false);
    setSearchOpen(true);
  };

  return (
    <>
      <header className="site-header">
        <div className="container">
          <div className="header-inner">

            {/* Logo */}
            <Link to="/" className="brand" onClick={closeMenu}>
              FRUITZ<span className="brand-dot">.</span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="header-nav">
              <Link to="/">Home</Link>
              <Link to="/shop">Shop</Link>
              <Link to="/blog">Blog</Link>
              <Link to="/faq">FAQ</Link>
              <Link to="/about">About</Link>
              <Link to="/contact">Contact</Link>
            </nav>

            {/* Header Actions */}
            <div className="header-actions">

              {/* Search */}
              <button
                type="button"
                className="search-button"
                aria-label="Open search"
                onClick={openSearch}
              >
                <Search size={19} />
              </button>

              {/* Cart */}
              <Link
                to="/cart"
                className="cart-button"
                aria-label={`Shopping cart with ${cartCount} items`}
                onClick={closeMenu}
              >
                <ShoppingCart size={21} />
                <span className="cart-count">{cartCount}</span>
              </Link>

              {/* Mobile Menu */}
              <button
                type="button"
                className="mobile-menu"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(!menuOpen)}
              >
                {menuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>

            </div>
          </div>

          {/* Mobile Navigation */}
          <div className={`mobile-nav ${menuOpen ? "open" : ""}`}>
            <nav className="mobile-nav-links">

              <Link to="/" onClick={closeMenu}>
                <Home size={19} />
                <span>Home</span>
              </Link>

              <Link to="/shop" onClick={closeMenu}>
                <Store size={19} />
                <span>Shop</span>
              </Link>

              <Link to="/blog" onClick={closeMenu}>
                <BookOpen size={19} />
                <span>Blog</span>
              </Link>

              <Link to="/faq" onClick={closeMenu}>
                <CircleHelp size={19} />
                <span>FAQ</span>
              </Link>

              <Link to="/about" onClick={closeMenu}>
                <Info size={19} />
                <span>About</span>
              </Link>

              <Link to="/contact" onClick={closeMenu}>
                <Phone size={19} />
                <span>Contact</span>
              </Link>

              <Link to="/cart" onClick={closeMenu}>
                <ShoppingCart size={19} />
                <span>My Cart ({cartCount})</span>
              </Link>

            </nav>
          </div>
        </div>

        {/* Mobile Overlay */}
        {menuOpen && (
          <div
            className="mobile-nav-overlay"
            onClick={closeMenu}
            aria-hidden="true"
          />
        )}
      </header>

      {/* Search Modal */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
    </>
  );
}

export default Header;
