import React from "react";
import Egg from "./Egg";

export default function EggIcon({ kind }) {
  return (
    <svg viewBox="-56 -65 112 130" aria-hidden="true">
      <Egg kind={kind} />
    </svg>
  );
}
