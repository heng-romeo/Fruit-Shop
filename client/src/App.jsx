
import { BrowserRouter, useLocation } from "react-router-dom";
import { CartProvider } from "./context/CartContext";

import AppRoutes from "./routes/AppRoutes";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";

import "./App.css";

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <>
      {!isAdminRoute && <Header />}

      {isAdminRoute ? (
        <AppRoutes />
      ) : (
        <main className="customer-main">
          <AppRoutes />
        </main>
      )}

      {!isAdminRoute && <Footer />}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
