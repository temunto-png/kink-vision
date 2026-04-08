import type { DrawingParams, DrawingPosition } from "@/types";

type CanvasSize = {
  width: number;
  height: number;
};

export function getDrawingParams(
  canvas: CanvasSize,
  position: DrawingPosition,
  lineCount: number,
) {
  const isMobileish = canvas.width < 640;
  const panelWidth = Math.min(canvas.width * (isMobileish ? 0.84 : 0.48), 460);
  const padding = isMobileish ? 18 : 24;
  const fontSize = isMobileish ? 18 : 24;
  const lineHeight = Math.round(fontSize * 1.5);
  const blockHeight = padding * 2 + lineCount * lineHeight;
  const margin = isMobileish ? 18 : 28;
  const leftX = margin;
  const rightX = canvas.width - margin - panelWidth;
  const topY = margin;
  const bottomY = canvas.height - margin - blockHeight;

  const placementMap: Record<DrawingPosition, Pick<DrawingParams, "x" | "y" | "align" | "baseline">> =
    {
      "top-left": { x: leftX, y: topY, align: "left", baseline: "top" },
      "top-right": { x: rightX, y: topY, align: "left", baseline: "top" },
      "bottom-left": { x: leftX, y: bottomY, align: "left", baseline: "top" },
      "bottom-right": { x: rightX, y: bottomY, align: "left", baseline: "top" },
    };

  return {
    ...placementMap[position],
    maxWidth: panelWidth,
    padding,
    fontSize,
    lineHeight,
    panelRadius: 22,
  } satisfies DrawingParams;
}
