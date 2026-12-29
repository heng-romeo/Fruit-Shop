import { BrowserRouter } from "react-router-dom";

import { CartProvider } from "./context/CartContext";

import AppRoutes from "./routes/AppRoutes";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Header />

        <main>
          <AppRoutes />
        </main>

        <Footer />
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
