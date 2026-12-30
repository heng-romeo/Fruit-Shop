import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronDown,
  Search,
  ShoppingBag,
  CreditCard,
  Truck,
  PackageCheck,
  MessageCircle,
  ArrowRight,
} from "lucide-react";

import "./FAQ.css";

const faqData = [
  {
    category: "Orders",
    icon: ShoppingBag,
    questions: [
      {
        q: "How can I place an order?",
        a: "Browse our Shop, select your favorite fruits, add them to your cart, and follow the checkout process to place your order.",
      },
      {
        q: "Can I change or cancel my order?",
        a: "Please contact our customer support as soon as possible if you need to change or cancel an order. Changes depend on the order status.",
      },
    ],
  },
  {
    category: "Payment",
    icon: CreditCard,
    questions: [
      {
        q: "What payment methods are available?",
        a: "Available payment methods will be displayed during checkout. Please select one of the supported methods before confirming your order.",
      },
      {
        q: "Is online payment secure?",
        a: "Please follow the payment instructions provided during checkout and never share your payment password or OTP with anyone.",
      },
    ],
  },
  {
    category: "Delivery",
    icon: Truck,
    questions: [
      {
        q: "How long does delivery take?",
        a: "Delivery time depends on your location and order availability. The estimated delivery information will be provided when your order is confirmed.",
      },
      {
        q: "Do you deliver to my area?",
        a: "Delivery availability depends on your location. Please contact our team to confirm whether delivery is available in your area.",
      },
    ],
  },
  {
    category: "Products",
    icon: PackageCheck,
    questions: [
      {
        q: "How do you select your fruits?",
        a: "FRUITZ aims to provide carefully selected fruits with a focus on freshness and quality.",
      },
      {
        q: "What if I receive damaged fruits?",
        a: "Please contact our support team with your order details and photos of the damaged products so we can review your concern.",
      },
    ],
  },
];

function FAQ() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [openQuestion, setOpenQuestion] = useState(0);
  const [search, setSearch] = useState("");

  const categories = ["All", ...faqData.map((item) => item.category)];

  const filteredFAQs = faqData
    .filter(
      (group) =>
        activeCategory === "All" || group.category === activeCategory
    )
    .map((group) => ({
      ...group,
      questions: group.questions.filter(
        (item) =>
          item.q.toLowerCase().includes(search.toLowerCase()) ||
          item.a.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter((group) => group.questions.length > 0);

  let questionIndex = 0;

  return (
    <main className="faq-page">

      {/* Hero */}
      <section className="faq-hero">
        <div className="faq-hero-content">
          <span className="faq-label">HELP CENTER</span>

          <h1>
            Frequently Asked
            <br />
            Questions.
          </h1>

          <p>
            Find quick answers to common questions about shopping,
            payments, delivery, and our products.
          </p>

          <a href="#faq-content" className="faq-hero-btn">
            Find Answers <ArrowRight size={18} />
          </a>
        </div>

        <div className="faq-hero-image">
          <img
            src="https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=1200&q=85"
            alt="Fresh fruits"
          />
        </div>
      </section>

      {/* FAQ */}
      <section className="faq-content-section" id="faq-content">

        <div className="faq-heading">
          <span className="faq-label">HOW CAN WE HELP?</span>
          <h2>Got Questions? We Have Answers.</h2>
          <p>
            Search or browse our frequently asked questions below.
          </p>
        </div>

        <div className="faq-search">
          <Search size={20} />

          <input
            type="text"
            placeholder="Search your question..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setOpenQuestion(0);
            }}
          />
        </div>

        <div className="faq-categories">
          {categories.map((category) => (
            <button
              key={category}
              className={
                activeCategory === category ? "active" : ""
              }
              onClick={() => {
                setActiveCategory(category);
                setOpenQuestion(0);
              }}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="faq-groups">
          {filteredFAQs.length > 0 ? (
            filteredFAQs.map((group) => {
              const Icon = group.icon;

              return (
                <div className="faq-group" key={group.category}>

                  <div className="faq-group-heading">
                    <div className="faq-group-icon">
                      <Icon size={23} />
                    </div>

                    <h3>{group.category}</h3>
                  </div>

                  {group.questions.map((item) => {
                    const currentIndex = questionIndex++;
                    const isOpen = openQuestion === currentIndex;

                    return (
                      <div
                        className={`faq-item ${isOpen ? "open" : ""}`}
                        key={item.q}
                      >
                        <button
                          className="faq-question"
                          onClick={() =>
                            setOpenQuestion(isOpen ? -1 : currentIndex)
                          }
                        >
                          <span>{item.q}</span>

                          <ChevronDown
                            size={20}
                            className="faq-chevron"
                          />
                        </button>

                        {isOpen && (
                          <div className="faq-answer">
                            {item.a}
                          </div>
                        )}
                      </div>
                    );
                  })}

                </div>
              );
            })
          ) : (
            <div className="faq-empty">
              <Search size={30} />
              <h3>No questions found</h3>
              <p>Try another keyword or category.</p>
            </div>
          )}
        </div>

      </section>

      {/* Contact CTA */}
      <section className="faq-contact-cta">
        <div className="faq-contact-icon">
          <MessageCircle size={30} />
        </div>

        <h2>Still Have Questions?</h2>

        <p>
          Can't find the answer you're looking for?
          Our team is happy to help.
        </p>

        <Link to="/contact" className="faq-contact-btn">
          Contact Us <ArrowRight size={18} />
        </Link>
      </section>

    </main>
  );
}

export default FAQ;