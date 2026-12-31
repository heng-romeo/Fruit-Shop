
import React from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock,
  Leaf,
} from "lucide-react";
import "./BlogDetails.css";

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
      "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=1200&q=85",
    content: [
      {
        heading: "Why Fresh Fruits Are Important",
        text: "Fresh fruits are an important part of a balanced diet. They provide essential vitamins, minerals, fiber, and antioxidants that help support everyday health.",
      },
      {
        heading: "Enjoy a Variety of Fruits",
        text: "Different fruits provide different nutrients. Apples, oranges, mangoes, bananas, and berries are delicious ways to add variety to your daily meals.",
      },
      {
        heading: "Make Fruits Part of Your Daily Routine",
        text: "Enjoy fruits as breakfast, snacks, smoothies, or desserts. Choosing fresh fruits regularly is a simple way to build healthier eating habits.",
      },
    ],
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
      "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=1200&q=85",
    content: [
      {
        heading: "Store Fruits Properly",
        text: "Different fruits need different storage conditions. Some fruits are best kept refrigerated, while others can stay fresh at room temperature.",
      },
      {
        heading: "Keep Fruits Clean and Dry",
        text: "Remove damaged fruits and keep storage containers clean. Excess moisture can cause fruits to spoil faster.",
      },
      {
        heading: "Check Your Fruits Regularly",
        text: "Check your fruit collection regularly and enjoy ripe fruits first to help reduce food waste.",
      },
    ],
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
      "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&q=85",
    content: [
      {
        heading: "Eat Different Colors",
        text: "Colorful fruits contain different natural plant compounds and nutrients. Eating a variety helps make meals more interesting.",
      },
      {
        heading: "Add More Variety to Your Meals",
        text: "Combine red strawberries, orange mangoes, green kiwi, and purple grapes for a colorful fruit selection.",
      },
      {
        heading: "Build Balanced Eating Habits",
        text: "Enjoy a variety of fruits as part of a balanced diet alongside vegetables, whole grains, and other nutritious foods.",
      },
    ],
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
    content: [
      {
        heading: "Make Fresh Fruit Smoothies",
        text: "Blend your favorite fruits with milk or yogurt to make a refreshing smoothie.",
      },
      {
        heading: "Prepare Easy Fruit Snacks",
        text: "Keep washed and prepared fruits ready for convenient snacks throughout the day.",
      },
      {
        heading: "Add Fruits to Breakfast",
        text: "Add sliced bananas, berries, or mangoes to oatmeal, yogurt, or breakfast bowls.",
      },
    ],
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
    content: [
      {
        heading: "Start with a Balanced Breakfast",
        text: "A balanced breakfast can include fruits, whole grains, and protein to help you start your morning.",
      },
      {
        heading: "Stay Hydrated",
        text: "Drink enough water throughout the day. Fruits with high water content can also contribute to hydration.",
      },
      {
        heading: "Create Consistent Habits",
        text: "Simple habits such as preparing breakfast and choosing fresh snacks can make your morning routine easier.",
      },
    ],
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
      "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=1200&q=85",
    content: [
      {
        heading: "Check the Appearance",
        text: "Look for fruits with natural colors and avoid fruits with unusual damage or excessive bruising.",
      },
      {
        heading: "Check the Texture and Smell",
        text: "Depending on the fruit, gentle firmness and a pleasant natural aroma can help you identify ripeness.",
      },
      {
        heading: "Choose Seasonal Fruits",
        text: "Seasonal fruits can be a delicious way to enjoy variety and freshness throughout the year.",
      },
    ],
  },
];

function BlogDetails() {
  const { id } = useParams();

  const post = posts.find((item) => item.id === Number(id));

  if (!post) {
    return <Navigate to="/blog" replace />;
  }

  return (
    <main className="blog-details-page">
      <div className="blog-details-container">
        <Link to="/blog" className="blog-back-link">
          <ArrowLeft size={17} />
          Back to Blog
        </Link>

        <header className="blog-details-header">
          <span className="blog-details-category">{post.category}</span>

          <h1>{post.title}</h1>

          <p>{post.description}</p>

          <div className="blog-details-meta">
            <span>
              <CalendarDays size={16} />
              {post.date}
            </span>

            <span>
              <Clock size={16} />
              {post.read}
            </span>
          </div>
        </header>

        <div className="blog-details-cover">
          <img src={post.image} alt={post.title} />
        </div>

        <article className="blog-article-content">
          <p className="blog-article-intro">{post.description}</p>

          {post.content.map((section, index) => (
            <section key={index}>
              <h2>{section.heading}</h2>
              <p>{section.text}</p>
            </section>
          ))}

          <div className="blog-article-note">
            <Leaf size={22} />
            <p>
              Enjoy fresh fruits every day and make healthy choices
              part of your lifestyle with FRUITZ.
            </p>
          </div>
        </article>

        <div className="blog-details-footer">
          <Link to="/blog">
            <ArrowLeft size={17} />
            Back to All Articles
          </Link>

          <Link to="/shop">
            Shop Fresh Fruits
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </main>
  );
}

export default BlogDetails;
