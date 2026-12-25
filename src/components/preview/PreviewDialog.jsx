import React, { useEffect, useRef, useState } from "react";
import { getProductDesign } from "../../utils/cartonDesign";
import Carton from "../common/Carton";
import Lid from "../common/Lid";
import Modal, { CloseButton } from "../common/Modal";
import SectionHeading from "../common/SectionHeading";

const TURN_ANGLE = 0.45;

function ViewerControls({ viewer, isLidOpen, onToggleLid }) {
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

export default function PreviewDialog({ design, product, onClose }) {
  const stageRef = useRef(null);
  const viewerRef = useRef(null);
  const [status, setStatus] = useState("loading"); // loading, ready or fallback
  const [isLidOpen, setIsLidOpen] = useState(true);

  // Three.js is large, so it is only downloaded when a preview opens.
  useEffect(() => {
    let isActive = true;
    import("../../utils/cartonViewer")
      .then(({ createCartonViewer }) => {
        if (!isActive) return;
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
    viewerRef.current.setLidOpen(!isLidOpen);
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
      {status === "ready" && (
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
