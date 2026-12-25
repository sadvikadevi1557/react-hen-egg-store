import React from "react";

export default function Logo() {
  return (
    <a className="logo" href="#top" aria-label="Yolkfolk home">
      <svg width="41" height="48" viewBox="0 0 44 50" aria-hidden="true">
        <path
          d="M21 3C12 3 3 21 3 30C3 52 41 53 41 30C41 19 31 3 21 3Z"
          fill="#fffdf3"
          stroke="currentColor"
          strokeWidth="3"
        />
        <circle cx="22" cy="30" r="12" fill="#ffbd1a" />
        <path
          d="M17 28v2m10 -2v2m-8 4q3 4 6 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      Yolkfolk
    </a>
  );
}
