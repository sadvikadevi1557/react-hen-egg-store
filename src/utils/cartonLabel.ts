import { CanvasTexture, SRGBColorSpace } from "three";
import { stickers } from "../data/cartonDesign";
import type { CartonDesign } from "../types";

const WIDTH = 1024;
const HEIGHT = 512;
const INK = "#174430";

// Draws the label on a canvas, which the 3D lid then uses as a picture.
export function createLabelTexture({
  label,
  message,
  slots,
  sticker,
}: CartonDesign) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable");

  const drawText = (
    text: string,
    font: string,
    y: number,
    maxWidth = WIDTH,
  ) => {
    context.font = font;
    context.fillText(text, WIDTH / 2, y, maxWidth);
  };

  // Paper with a stitched border
  context.fillStyle = "#fff4d3";
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.strokeStyle = "#967949";
  context.lineWidth = 4;
  context.setLineDash([12, 8]);
  context.strokeRect(20, 20, WIDTH - 40, HEIGHT - 40);

  // Text. A long name or note is squeezed into the maximum width.
  context.textAlign = "center";
  context.fillStyle = INK;
  drawText("Yolkfolk", "bold 46px Georgia", 100);
  drawText(label || "Farm fresh eggs", "bold 86px Georgia", 233, 922);
  drawText(message || "Good mornings start here.", "44px Arial", 309, 910);
  drawText(slots.length + " HEN EGGS", "bold 31px Arial", 425);

  // Sticker
  context.fillStyle = "#ffc22d";
  context.beginPath();
  context.arc(915, 98, 61, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = INK;
  context.font = "74px Arial";
  context.fillText(stickers[sticker].symbol, 915, 123);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
