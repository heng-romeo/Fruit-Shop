import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Target,
  Leaf,
  Truck,
  ShoppingBasket,
  ShieldCheck,
  Heart,
  Sparkles,
} from "lucide-react";
import "./About.css";

const features = [
  {
    icon: Leaf,
    title: "Fresh & High Quality",
    description: "Carefully selected from trusted farms.",
  },
  {
    icon: Truck,
    title: "Fast Delivery",
    description: "Get your fresh fruits delivered quickly and safely.",
  },
  {
    icon: ShoppingBasket,
    title: "Wide Selection",
    description: "A variety of local and imported fruits all in one place.",
  },
  {
    icon: ShieldCheck,
    title: "Safe & Reliable",
    description: "Quality checked and properly packed with care.",
  },
];

function About() {
  return (
    <main className="about-page">

      {/* Hero Section */}
      <section className="about-hero">
        <div className="about-hero-content">
          <span className="about-label">ABOUT FRUITZ</span>

          <h1>
            Fresh Fruits,
            <br />
            Better Living.
          </h1>

          <p>
            Bringing you a wide selection of fresh, high-quality fruits
            for a healthier and happier lifestyle.
          </p>

          <Link to="/shop" className="about-primary-btn">
            Shop Now <ArrowRight size={19} />
          </Link>
        </div>

        <div className="about-hero-image">
          <img
            src="https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=1200&q=85"
            alt="Fresh colorful fruits"
          />
        </div>
      </section>

      {/* Our Story Section */}
      <section className="about-story-section">
        <div className="about-story-image">
          <img
            src="https://i.pinimg.com/736x/78/79/b1/7879b1895b7843a2980e88197f792c4e.jpg"
            alt="Fresh apples from farm"
          />
        </div>

        <div className="about-story-content">
          <span className="about-label">OUR STORY</span>

          <h2>The Story of FRUITZ</h2>

          <p>
            FRUITZ was created with a simple idea — to make fresh,
            healthy fruits easily accessible to everyone.
          </p>

          <p>
            We believe that eating fresh fruits is an important part
            of a healthy lifestyle. That's why we carefully select
            quality fruits and bring them together in one convenient place.
          </p>

          <p>
            Our goal is to make every shopping experience simple,
            enjoyable, and full of freshness.
          </p>
        </div>

        <div className="about-mission-vision">

          <div className="about-info-item">
            <div className="about-info-icon">
              <Target size={35} />
            </div>

            <div>
              <h3>Our Mission</h3>
              <p>
                To deliver fresh, nutritious, and high-quality
                fruits to every home.
              </p>
            </div>
          </div>

          <div className="about-info-item">
            <div className="about-info-icon">
              <Leaf size={35} />
            </div>

            <div>
              <h3>Our Vision</h3>
              <p>
                To be a trusted fruit store, promoting a healthier
                and greener lifestyle.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* Why Choose Us */}
      <section className="about-features-section">
        <div className="about-section-heading">
          <span className="about-label">WHY CHOOSE US</span>
          <h2>What Makes FRUITZ Different?</h2>
          <p>
            We care about freshness, quality, and making your
            fruit shopping experience better.
          </p>
        </div>

        <div className="about-features-grid">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <div className="about-feature-card" key={index}>
                <div className="about-feature-icon">
                  <Icon size={42} strokeWidth={1.8} />
                </div>

                <div className="about-feature-text">
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="about-cta-section">
        <div className="about-cta-image">
          <img
            src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=1000&q=85"
            alt="Fresh fruits and vegetables"
          />
        </div>

        <div className="about-cta-content">
          <div className="about-cta-icon">
            <Sparkles size={23} />
          </div>

          <h2>Ready to Eat Fresh?</h2>

          <p>
            Explore our fresh and delicious fruits today.
          </p>

          <Link to="/shop" className="about-cta-btn">
            Shop Now <ArrowRight size={18} />
          </Link>
        </div>
      </section>

    </main>
  );
}

export default About;