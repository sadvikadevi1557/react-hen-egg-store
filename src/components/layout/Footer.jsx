import React from "react";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="wrap">
      <Logo />
      <div>
        React + Vite demo store
        <br />
        <small>Sample prices in USD · No real orders</small>
      </div>
      <div className="footlinks">
        <a href="#shop">Shop</a>
        <a href="#builder">Build a box</a>
        <a href="#kitchen">Plan &amp; cook</a>
        <a href="#faq">FAQ</a>
        <a href="https://github.com/sadvikadevi1557/react-hen-egg-store">
          GitHub ↗
        </a>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
