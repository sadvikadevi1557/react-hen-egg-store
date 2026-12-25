import React from "react";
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

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <CartProvider>
      <App />
    </CartProvider>
  </BrowserRouter>,
);
