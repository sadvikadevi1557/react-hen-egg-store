import type { ShellKind } from "../../types";
import Egg from "./Egg";

export default function EggIcon({ kind }: { kind: ShellKind }) {
  return (
    <svg viewBox="-56 -65 112 130" aria-hidden="true">
      <Egg kind={kind} />
    </svg>
  );
}
