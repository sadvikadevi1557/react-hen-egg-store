import React, { useState } from "react";
import PreviewDialog from "./PreviewDialog";

// Pass a `design` for a custom carton or a `product` from the catalog.
export default function PreviewButton({ design, product }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button className="view-launch" onClick={() => setIsOpen(true)}>
        ◇ View in 3D
      </button>
      {isOpen && (
        <PreviewDialog
          design={design}
          product={product}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
