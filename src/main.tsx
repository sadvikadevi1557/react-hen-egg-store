import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { CartProvider } from "./context/CartProvider";
// Later files override earlier ones, so keep this order.
import "./styles/style.css";
import "./styles/shopping.css";
import "./styles/kitchen.css";
import "./styles/story.css";
import "./styles/collection.css";
import "./styles/studio.css";
import "./styles/farmhouse.css";

const root = document.getElementById("root");
if (!root) throw new Error("The #root element is missing");

createRoot(root).render(
  <BrowserRouter>
    <CartProvider>
      <App />
    </CartProvider>
  </BrowserRouter>,
);
