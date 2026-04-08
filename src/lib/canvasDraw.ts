import { getDrawingParams } from "@/lib/drawingTable";
import type { DrawingPosition, KinkProfile } from "@/types";

type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export function drawRoundedRect(
  context: Ctx2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

export function drawProfilePanel(
  context: Ctx2D,
  profile: KinkProfile,
  position: DrawingPosition,
  width: number,
  height: number,
): void {
  const params = getDrawingParams({ width, height }, position, profile.formattedLines.length);
  const boxHeight = params.padding * 2 + profile.formattedLines.length * params.lineHeight;

  drawRoundedRect(context, params.x, params.y, params.maxWidth, boxHeight, params.panelRadius);
  context.fillStyle = "rgba(10, 8, 9, 0.56)";
  context.fill();
  context.strokeStyle = "rgba(255, 255, 255, 0.16)";
  context.lineWidth = 1;
  context.stroke();

  context.fillStyle = "#fff8f2";
  context.textAlign = params.align;
  context.textBaseline = params.baseline;
  context.font = `700 ${params.fontSize}px "Noto Sans JP", "Yu Gothic", sans-serif`;

  profile.formattedLines.forEach((line, index) => {
    context.fillText(
      line,
      params.x + params.padding,
      params.y + params.padding + index * params.lineHeight,
      params.maxWidth - params.padding * 2,
    );
  });
}
