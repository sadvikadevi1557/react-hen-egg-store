import React from "react";

export default function Faq() {
  return (
    <section id="faq" className="wrap">
      <h2>Egg questions</h2>
      <details>
        <summary>What comes in each carton?</summary>Choose 6, 12 or 24 hen
        eggs. The Farmhouse Mix includes equal numbers of each shell color. You
        can also build a custom box of 6, 12 or 24 eggs.
      </details>
      <details>
        <summary>How do demo subscriptions work?</summary>
        Use the{" "}
        <a className="text-link" href="#planner">
          calculator
        </a>{" "}
        to estimate your weekly mix, then save a sample{" "}
        <a className="text-link" href="#subscription">
          plan
        </a>
        . You can change or pause it in this browser. The plan is separate from
        your one-time demo cart.
      </details>
      <details>
        <summary>Can I place a real order?</summary>This is a demo store with
        sample prices in US dollars. No orders, payments or deliveries are made.
      </details>
    </section>
  );
}
