import { useState } from "react";
import PreviewDialog, { type PreviewSubject } from "./PreviewDialog";

export default function PreviewButton(subject: PreviewSubject) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button className="view-launch" onClick={() => setIsOpen(true)}>
        ◇ View in 3D
      </button>
      {isOpen && (
        <PreviewDialog {...subject} onClose={() => setIsOpen(false)} />
      )}
    </>
  );
}
