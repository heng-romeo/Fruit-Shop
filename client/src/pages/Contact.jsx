import React, { useState } from "react";
import {
  ArrowRight,
  Mail,
  Phone,
  MapPin,
  Clock,
  MessageCircle,
  Send,
  Leaf,
  Headphones,
} from "lucide-react";

import "./Contact.css";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Frontend demo only. Backend integration will be added later.
    setSubmitted(true);

    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  };

  return (
    <main className="contact-page">

      {/* HERO */}
      <section className="contact-hero">
        <div className="contact-hero-content">
          <span className="contact-label">CONTACT US</span>

          <h1>
            Get in Touch
            <br />
            With FRUITZ.
          </h1>

          <p>
            Have a question or need assistance? We are always happy
            to hear from you. Let's make your shopping experience better.
          </p>

          <a href="#contact-form" className="contact-primary-btn">
            Send Us a Message
            <ArrowRight size={19} />
          </a>
        </div>

        <div className="contact-hero-image">
          <img
            src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&q=85"
            alt="Fresh fruits and vegetables"
          />
        </div>
      </section>

      {/* CONTACT INTRO */}
      <section className="contact-intro">
        <span className="contact-label">WE'RE HERE TO HELP</span>

        <h2>How Can We Help You?</h2>

        <p>
          Whether you have questions about our products, your order,
          or anything else, feel free to contact our team.
        </p>
      </section>

      {/* CONTACT CARDS */}
      <section className="contact-info-grid">

        <div className="contact-info-card">
          <div className="contact-info-icon">
            <Headphones size={30} />
          </div>

          <h3>Customer Support</h3>

          <p>
            Need help with something? Send us a message
            and our team will assist you.
          </p>
        </div>

        <div className="contact-info-card">
          <div className="contact-info-icon">
            <MessageCircle size={30} />
          </div>

          <h3>Product Questions</h3>

          <p>
            Have questions about fruit quality, availability,
            or product information?
          </p>
        </div>

        <div className="contact-info-card">
          <div className="contact-info-icon">
            <Mail size={30} />
          </div>

          <h3>Order Assistance</h3>

          <p>
            Contact us if you need help with your shopping
            or order information.
          </p>
        </div>

      </section>

      {/* CONTACT FORM */}
      <section className="contact-main-section" id="contact-form">

        <div className="contact-form-info">
          <span className="contact-label">LET'S TALK</span>

          <h2>
            We'd Love to
            <br />
            Hear From You.
          </h2>

          <p>
            Your feedback matters to us. Fill out the form
            and tell us how we can help.
          </p>

          <div className="contact-benefit-list">
            <div>
              <div className="contact-benefit-icon">
                <Leaf size={21} />
              </div>

              <span>We're always happy to help.</span>
            </div>

            <div>
              <div className="contact-benefit-icon">
                <Clock size={21} />
              </div>

              <span>We value your time and feedback.</span>
            </div>

            <div>
              <div className="contact-benefit-icon">
                <MessageCircle size={21} />
              </div>

              <span>Your voice helps us improve.</span>
            </div>
          </div>

          <div className="contact-decoration">
            <img
              src="https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=700&q=85"
              alt="Healthy fresh fruit"
            />
          </div>
        </div>

        <div className="contact-form-wrapper">

          <div className="contact-form-heading">
            <h3>Send a Message</h3>
            <p>Fill in the details below.</p>
          </div>

          {submitted ? (
            <div className="contact-success">
              <div className="contact-success-icon">
                <Send size={30} />
              </div>

              <h3>Thank You!</h3>

              <p>
                Your demo form has been submitted successfully.
                Backend message delivery is not connected yet.
              </p>

              <button
                type="button"
                onClick={() => setSubmitted(false)}
              >
                Send Another Message
              </button>
            </div>
          ) : (

            <form onSubmit={handleSubmit}>

              <div className="contact-form-row">

                <div className="contact-form-group">
                  <label htmlFor="contact-name">Your Name</label>

                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="contact-form-group">
                  <label htmlFor="contact-email">Email Address</label>

                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

              <div className="contact-form-group">
                <label htmlFor="contact-subject">Subject</label>

                <input
                  id="contact-subject"
                  type="text"
                  name="subject"
                  placeholder="What is your message about?"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="contact-form-group">
                <label htmlFor="contact-message">Your Message</label>

                <textarea
                  id="contact-message"
                  name="message"
                  rows="6"
                  placeholder="Write your message here..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                />
              </div>

              <button type="submit" className="contact-submit-btn">
                Send Message
                <Send size={18} />
              </button>

            </form>

          )}

        </div>

      </section>

      {/* CTA */}
      <section className="contact-cta-section">
        <div className="contact-cta-image">
          <img
            src="https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=1200&q=85"
            alt="Fresh colorful fruits"
          />
        </div>

        <div className="contact-cta-content">
          <span>FRESHNESS STARTS HERE</span>

          <h2>Let's Make Life Fresher Together.</h2>

          <p>
            Discover fresh and delicious fruits with FRUITZ.
          </p>

          <a href="/shop" className="contact-cta-btn">
            Explore Our Shop
            <ArrowRight size={18} />
          </a>
        </div>
      </section>

    </main>
  );
}

export default Contact;