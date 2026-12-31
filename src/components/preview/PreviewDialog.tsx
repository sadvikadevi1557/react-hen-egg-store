import { useEffect, useRef, useState } from "react";
import type { CartonDesign, Product } from "../../types";
import { getProductDesign } from "../../utils/cartonDesign";
import type { CartonViewer } from "../../utils/cartonViewer";
import Carton from "../common/Carton";
import Lid from "../common/Lid";
import Modal, { CloseButton } from "../common/Modal";
import SectionHeading from "../common/SectionHeading";

const TURN_ANGLE = 0.45;

// Either the design of a custom carton or a product from the catalog.
export type PreviewSubject =
  | { design: CartonDesign; product?: undefined }
  | { product: Product; design?: undefined };

interface ViewerControlsProps {
  viewer: CartonViewer;
  isLidOpen: boolean;
  onToggleLid: () => void;
}

function ViewerControls({
  viewer,
  isLidOpen,
  onToggleLid,
}: ViewerControlsProps) {
  return (
    <>
      <p>Drag to rotate or use the arrow keys on the carton.</p>
      <div className="studio-pills">
        <button onClick={onToggleLid}>
          {isLidOpen ? "Close lid" : "Open lid"}
        </button>
        <button onClick={() => viewer.turn(-TURN_ANGLE, 0)}>Turn left</button>
        <button onClick={() => viewer.turn(TURN_ANGLE, 0)}>Turn right</button>
        <button onClick={() => viewer.reset()}>Reset view</button>
      </div>
    </>
  );
}

type PreviewDialogProps = PreviewSubject & { onClose: () => void };

export default function PreviewDialog({
  design,
  product,
  onClose,
}: PreviewDialogProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<CartonViewer | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">(
    "loading",
  );
  const [isLidOpen, setIsLidOpen] = useState(true);

  // Three.js is large, so it is only downloaded when a preview opens.
  useEffect(() => {
    let isActive = true;
    import("../../utils/cartonViewer")
      .then(({ createCartonViewer }) => {
        if (!isActive || !stageRef.current) return;
        viewerRef.current = createCartonViewer(
          stageRef.current,
          design ?? getProductDesign(product),
          () => setStatus("fallback"),
        );
        setStatus("ready");
      })
      .catch(() => {
        if (isActive) setStatus("fallback");
      });
    return () => {
      isActive = false;
      viewerRef.current?.dispose();
    };
  }, []);

  function toggleLid() {
    viewerRef.current?.setLidOpen(!isLidOpen);
    setIsLidOpen(!isLidOpen);
  }

  return (
    <Modal
      className="detail viewer"
      labelledBy="preview-title"
      onClose={onClose}
    >
      <CloseButton label="Close 3D preview" onClick={onClose} />
      <SectionHeading withLine={false}>Packaging studio</SectionHeading>
      <h2 id="preview-title">
        {design?.label || product?.name || "My carton"}
      </h2>
      <div
        ref={stageRef}
        className="viewer-stage"
        hidden={status === "fallback"}
      />
      {status === "loading" && <p role="status">Preparing the carton…</p>}
      {status === "ready" && viewerRef.current && (
        <ViewerControls
          viewer={viewerRef.current}
          isLidOpen={isLidOpen}
          onToggleLid={toggleLid}
        />
      )}
      {status === "fallback" && (
        <>
          <p>3D unavailable on this device. Here’s the flat preview.</p>
          {design ? <Lid design={design} /> : <Carton product={product} />}
        </>
      )}
    </Modal>
  );
}
