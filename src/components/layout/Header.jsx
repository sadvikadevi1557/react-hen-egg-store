import React from "react";
import CartButton from "./CartButton";
import Logo from "./Logo";
import Menu from "./Menu";

export default function Header() {
  return (
    <header>
      <div className="wrap nav">
        <Logo />
        <nav aria-label="Main">
          <a href="#top">Egg story</a>
          <a href="#shop">Shop eggs</a>
          <a href="#builder">Build a box</a>
          <a href="#kitchen">Plan &amp; cook</a>
        </nav>
        <Menu />
        <CartButton />
      </div>
    </header>
  );
}
