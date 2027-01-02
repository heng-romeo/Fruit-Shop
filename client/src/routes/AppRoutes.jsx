
import { Routes, Route } from "react-router-dom";

// Customer Pages
import Home from "../pages/Home";
import Shop from "../pages/Shop";
import ProductDetails from "../pages/ProductDetails";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import About from "../pages/About";
import Contact from "../pages/Contact";
import Blog from "../pages/Blog";
import BlogDetails from "../pages/BlogDetails";
import FAQ from "../pages/FAQ";
import AdminUpload from "../pages/AdminUpload";

// Admin Layout
import AdminLayout from "../components/admin/layout/AdminLayout";

// Admin Pages
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminProducts from "../components/admin/products/AdminProducts";
import AdminCategories from "../components/admin/categories/AdminCategories";
import AdminOrders from "../components/admin/orders/AdminOrders";



function AppRoutes() {
  return (
    <Routes>
      {/* Customer Website */}
      <Route path="/" element={<Home />} />
      <Route path="/shop" element={<Shop />} />
      <Route path="/product/:id" element={<ProductDetails />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:id" element={<BlogDetails />} />
      <Route path="/faq" element={<FAQ />} />

      {/* Admin Upload */}
      <Route path="/admin/upload" element={<AdminUpload />} />
      

      {/* Admin Panel */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="orders" element={<AdminOrders />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
