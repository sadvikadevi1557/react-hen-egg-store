import React, { useRef, useEffect, useState } from "react";
import { Carton } from "./Carton";
import { Lid } from "./Lid";
import { baseOf, shellPattern } from "./store";

export default function Preview({ design, product }) {
  const [visible, show] = useState(false);
  return (
    <>
      <button className="view-launch" onClick={() => show(true)}>
        ◇ View in 3D
      </button>
      {visible && (
        <Viewer product={product} design={design} close={() => show(false)} />
      )}
    </>
  );
}
function Viewer({ design, product, close }) {
  const dialog = useRef(null),
    host = useRef(null),
    control = useRef(null);
  const [state, set] = useState("loading"),
    [open, toggle] = useState(true);
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    let active = true;
    import("./model")
      .then(({ build }) => {
        if (!active) return;
        const config = design ?? {
          label: baseOf(product).name,
          wrap:
            {
              summer: 2,
              autumn: 0,
              winter: 4,
              valentine: 3,
              spring: 1,
              easter: 3,
            }[baseOf(product).id] ?? 1,
          sticker:
            { winter: 3, valentine: 1, spring: 2, easter: 2 }[
              baseOf(product).id
            ] ?? 0,
          message: product.group ?? "Farm collection",
          slots: Array.from(
            { length: product.size ?? 12 },
            (_, i) => shellPattern(product)[i % 6],
          ),
        };
        control.current = build(host.current, config, () => set("fallback"));
        set("ready");
      })
      .catch(() => {
        if (active) set("fallback");
      });
    return () => {
      active = false;
      control.current?.dispose();
      el.close();
    };
  }, []);
  return (
    <dialog
      className="detail viewer"
      ref={dialog}
      onCancel={close}
      aria-labelledby="preview-title"
    >
      <button className="close" aria-label="Close 3D preview" onClick={close}>
        ×
      </button>
      <div className="eyebrow">Packaging studio</div>
      <h2 id="preview-title">
        {design?.label || product?.name || "My carton"}
      </h2>
      <div ref={host} className="viewer-stage" hidden={state === "fallback"} />
      {state === "loading" && <p role="status">Preparing the carton…</p>}
      {state === "fallback" ? (
        <>
          <p>3D unavailable on this device. Here’s the flat preview.</p>
          {design ? <Lid design={design} /> : <Carton product={product} />}
        </>
      ) : (
        state === "ready" && (
          <>
            <p>Drag to rotate or use the arrow keys on the carton.</p>
            <div className="studio-pills">
              <button
                onClick={() => {
                  control.current.lid(!open);
                  toggle(!open);
                }}
              >
                {open ? "Close lid" : "Open lid"}
              </button>
              <button onClick={() => control.current.turn(-0.45, 0)}>
                Turn left
              </button>
              <button onClick={() => control.current.turn(0.45, 0)}>
                Turn right
              </button>
              <button onClick={() => control.current.reset()}>
                Reset view
              </button>
            </div>
          </>
        )
      )}
    </dialog>
  );
}
