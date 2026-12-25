import React from "react";

const links = [
  { href: "#shop", label: "Shop eggs" },
  { href: "#builder", label: "Build a box" },
  { href: "#flock", label: "Meet the flock" },
  { href: "#seasons", label: "Seasonal eggs" },
  { href: "#planner", label: "Calculator" },
  { href: "#subscription", label: "Subscriptions" },
  { href: "#recipes", label: "Recipes" },
  { href: "#faq", label: "FAQ" },
];

export default function Menu() {
  function closeOnBlur(event) {
    const menu = event.currentTarget;
    if (!menu.contains(event.relatedTarget)) menu.open = false;
  }
  function closeOnEscape(event) {
    if (event.key !== "Escape") return;
    const menu = event.currentTarget;
    menu.open = false;
    menu.querySelector("summary").focus();
  }
  // Move keyboard focus to the section, not only the scroll position.
  function goToSection(event) {
    const { hash } = event.target;
    if (!hash) return;
    event.currentTarget.parentElement.open = false;
    const section = document.getElementById(hash.slice(1));
    if (!section) return;
    section.tabIndex = -1;
    section.focus();
  }
  return (
    <details className="jump" onBlur={closeOnBlur} onKeyDown={closeOnEscape}>
      <summary>Menu</summary>
      <div onClick={goToSection}>
        {links.map(({ href, label }) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
      </div>
    </details>
  );
}
