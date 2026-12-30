import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Clock, Leaf } from "lucide-react";
import "./Blog.css";

const posts = [
  {
    id: 1,
    category: "Healthy Living",
    title: "Why Eating Fresh Fruits Every Day Matters",
    description:
      "Discover how adding fresh fruits to your daily meals can support a healthier lifestyle.",
    date: "December 20, 2026",
    read: "5 min read",
    image:
      "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=800&q=85",
  },
  {
    id: 2,
    category: "Fruit Tips",
    title: "How to Keep Your Fruits Fresh Longer",
    description:
      "Simple and practical tips to store your favorite fruits and reduce food waste.",
    date: "December 18, 2026",
    read: "4 min read",
    image:
      "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=800&q=85",
  },
  {
    id: 3,
    category: "Nutrition",
    title: "Colorful Fruits, Better Nutrition",
    description:
      "Learn why enjoying different kinds of colorful fruits is a great choice.",
    date: "December 15, 2026",
    read: "6 min read",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=85",
  },
  {
    id: 4,
    category: "Fruit Tips",
    title: "Easy Ways to Enjoy More Fruits",
    description:
      "From smoothies to healthy snacks, find easy ways to enjoy fruits every day.",
    date: "December 12, 2026",
    read: "3 min read",
    image:
      "https://i.pinimg.com/736x/df/b4/ee/dfb4ee87c15e37c5b87329964d55a42e.jpg",
  },
  {
    id: 5,
    category: "Healthy Living",
    title: "Creating a Healthy Morning Routine",
    description:
      "Start your day with simple healthy habits and delicious fresh fruits.",
    date: "December 10, 2026",
    read: "5 min read",
    image:
      "https://i.pinimg.com/736x/39/d4/08/39d408f0ea20195866fdebc6cdcddc41.jpg",
  },
  {
    id: 6,
    category: "Nutrition",
    title: "A Guide to Choosing Fresh Fruits",
    description:
      "Discover helpful tips for choosing delicious and fresh fruits.",
    date: "December 8, 2026",
    read: "4 min read",
    image:
      "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=800&q=85",
  },
];

function Blog() {
  return (
    <main className="blog-page">

      <section className="blog-hero">
        <div className="blog-hero-content">
          <span className="blog-label">FRUITZ JOURNAL</span>

          <h1>
            Fresh Ideas,
            <br />
            Healthy Living.
          </h1>

          <p>
            Explore fresh ideas, fruit tips, nutrition insights,
            and inspiration for a healthier lifestyle.
          </p>

          <a href="#blog-posts" className="blog-hero-btn">
            Explore Articles <ArrowRight size={18} />
          </a>
        </div>

        <div className="blog-hero-image">
          <img
            src="https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=1200&q=85"
            alt="Healthy fresh fruit"
          />
        </div>
      </section>

      <section className="blog-intro" id="blog-posts">
        <span className="blog-label">OUR LATEST ARTICLES</span>
        <h2>Fresh From FRUITZ</h2>
        <p>
          Ideas and inspiration to help you enjoy a fresher,
          healthier everyday life.
        </p>
      </section>

      <section className="blog-grid-section">
        <div className="blog-grid">
          {posts.map((post) => (
            <article className="blog-card" key={post.id}>
              <div className="blog-card-image">
                <img src={post.image} alt={post.title} />
                <span>{post.category}</span>
              </div>

              <div className="blog-card-content">
                <div className="blog-meta">
                  <span>
                    <CalendarDays size={14} />
                    {post.date}
                  </span>

                  <span>
                    <Clock size={14} />
                    {post.read}
                  </span>
                </div>

                <h3>{post.title}</h3>
                <p>{post.description}</p>

                <button
                  className="blog-read-btn"
                  onClick={() =>
                    window.alert("Blog article details coming soon!")
                  }
                >
                  Read More <ArrowRight size={17} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="blog-cta">
        <div className="blog-cta-icon">
          <Leaf size={28} />
        </div>

        <h2>Make Every Day a Fresh Day.</h2>

        <p>
          Discover delicious fruits and bring more freshness
          into your daily life.
        </p>

        <Link to="/shop" className="blog-cta-btn">
          Shop Fresh Fruits <ArrowRight size={18} />
        </Link>
      </section>

    </main>
  );
}

export default Blog;