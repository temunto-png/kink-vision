/// <reference lib="webworker" />

import { drawProfilePanel } from "@/lib/canvasDraw";
import type { RenderRequest, RenderResult } from "@/types";

declare const self: DedicatedWorkerGlobalScope;

async function loadBitmap(buffer: ArrayBuffer, mimeType: string) {
  const blob = new Blob([buffer], { type: mimeType });
  try {
    return await createImageBitmap(blob);
  } catch {
    throw new Error("BROWSER_UNSUPPORTED");
  }
}

function supportsOffscreenRendering() {
  if (typeof OffscreenCanvas === "undefined" || typeof createImageBitmap === "undefined") {
    return false;
  }

  return typeof OffscreenCanvas.prototype.convertToBlob === "function";
}

async function renderImage({ buffer, mimeType, profile, position }: RenderRequest): Promise<RenderResult> {
  if (!supportsOffscreenRendering()) {
    return { ok: false, error: "BROWSER_UNSUPPORTED" };
  }

  const bitmap = await loadBitmap(buffer, mimeType);
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);

  const context = canvas.getContext("2d");

  if (!context) {
    return { ok: false, error: "Canvas context could not be created." };
  }

  context.drawImage(bitmap, 0, 0, bitmap.width, bitmap.height);

  const overlay = context.createLinearGradient(0, 0, bitmap.width, bitmap.height);
  overlay.addColorStop(0, "rgba(10, 10, 10, 0.08)");
  overlay.addColorStop(1, "rgba(255, 119, 91, 0.16)");
  context.fillStyle = overlay;
  context.fillRect(0, 0, bitmap.width, bitmap.height);

  drawProfilePanel(context, profile, position, bitmap.width, bitmap.height);

  // WebP は出力形式としてサポートが不安定なため JPEG にフォールバック
  const outputType = mimeType === "image/png" ? "image/png" : "image/jpeg";
  const blobOptions = outputType === "image/jpeg" ? { type: outputType, quality: 0.92 } : { type: outputType };
  let blob: Blob;
  try {
    blob = await canvas.convertToBlob(blobOptions);
  } catch {
    return { ok: false, error: "BROWSER_UNSUPPORTED" };
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
        return;
      }
      reject(new Error("Could not convert blob to data url."));
    };
    reader.onerror = () => reject(new Error("Could not convert blob to data url."));
    reader.readAsDataURL(blob);
  });

  return { ok: true, dataUrl };
}

self.onmessage = async (event: MessageEvent<RenderRequest>) => {
  if (!supportsOffscreenRendering()) {
    self.postMessage({ ok: false, error: "BROWSER_UNSUPPORTED" } satisfies RenderResult);
    return;
  }

  try {
    const result = await renderImage(event.data);
    self.postMessage(result);
  } catch (err) {
    const isBrowserUnsupported = err instanceof Error && err.message === "BROWSER_UNSUPPORTED";
    self.postMessage({
      ok: false,
      error: isBrowserUnsupported ? "BROWSER_UNSUPPORTED" : "画像生成に失敗しました。",
    } satisfies RenderResult);
  }
};
