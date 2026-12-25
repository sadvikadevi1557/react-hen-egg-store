import React, { useLayoutEffect, useRef } from "react";

// A native <dialog> that is open for as long as it is rendered.
// The parent decides when to stop rendering it by handling `onClose`.
export default function Modal({
  ref,
  className,
  labelledBy,
  onClose,
  closeOnBackdrop = false,
  children,
}) {
  const ownRef = useRef(null);
  const dialogRef = ref ?? ownRef;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function handleCancel(event) {
    // Escape would close the dialog without telling React.
    event.preventDefault();
    onClose();
  }
  function handleClick(event) {
    // Clicks on the backdrop reach the dialog itself, not its content.
    if (closeOnBackdrop && event.target === dialogRef.current) onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className={className}
      aria-labelledby={labelledBy}
      onCancel={handleCancel}
      onClick={handleClick}
    >
      {children}
    </dialog>
  );
}

export function CloseButton({ label, onClick }) {
  return (
    <button className="close" aria-label={label} onClick={onClick}>
      ×
    </button>
  );
}
