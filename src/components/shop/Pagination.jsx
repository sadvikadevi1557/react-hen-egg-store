import React from "react";

export default function Pagination({ page, pageCount, onChange }) {
  if (pageCount <= 1) return null;
  return (
    <div className="pages" role="group" aria-label="Collection pages">
      <button disabled={page === 0} onClick={() => onChange(page - 1)}>
        ← Prev
      </button>
      {Array.from({ length: pageCount }, (_, n) => (
        <button
          key={n}
          aria-current={page === n ? "page" : undefined}
          onClick={() => onChange(n)}
        >
          {n + 1}
        </button>
      ))}
      <button
        disabled={page + 1 >= pageCount}
        onClick={() => onChange(page + 1)}
      >
        Next →
      </button>
    </div>
  );
}
