import {
  type MouseEvent,
  type ReactNode,
  type RefObject,
  type SyntheticEvent,
  useLayoutEffect,
  useRef,
} from "react";

interface ModalProps {
  ref?: RefObject<HTMLDialogElement | null>;
  className?: string;
  labelledBy: string; // The id of the title inside the dialog.
  onClose: () => void;
  closeOnBackdrop?: boolean;
  children: ReactNode;
}

// A native <dialog> that is open for as long as it is rendered.
// The parent decides when to stop rendering it by handling `onClose`.
export default function Modal({
  ref,
  className,
  labelledBy,
  onClose,
  closeOnBackdrop = false,
  children,
}: ModalProps) {
  const ownRef = useRef<HTMLDialogElement>(null);
  const dialogRef = ref ?? ownRef;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function handleCancel(event: SyntheticEvent) {
    // Escape would close the dialog without telling React.
    event.preventDefault();
    onClose();
  }
  function handleClick(event: MouseEvent) {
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

interface CloseButtonProps {
  label: string;
  onClick: () => void;
}

export function CloseButton({ label, onClick }: CloseButtonProps) {
  return (
    <button className="close" aria-label={label} onClick={onClick}>
      ×
    </button>
  );
}
