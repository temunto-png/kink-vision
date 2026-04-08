import { drawProfilePanel } from "@/lib/canvasDraw";
import type { DrawingPosition, KinkProfile, RenderResult } from "@/types";

const BROWSER_UNSUPPORTED_ERROR = "BROWSER_UNSUPPORTED";

function supportsWorkerCanvasRendering() {
  if (typeof window === "undefined" || typeof Worker === "undefined") {
    return false;
  }

  if (typeof OffscreenCanvas === "undefined" || typeof createImageBitmap === "undefined") {
    return false;
  }

  return typeof OffscreenCanvas.prototype.convertToBlob === "function";
}

async function renderWithMainThread(
  file: File,
  profile: KinkProfile,
  position: DrawingPosition,
  onProgress?: (percent: number) => void,
): Promise<RenderResult> {
  onProgress?.(40);

  return new Promise<RenderResult>((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const context = canvas.getContext("2d");

      if (!context) {
        resolve({ ok: false, error: "Canvas context could not be created." });
        return;
      }

      context.drawImage(img, 0, 0, canvas.width, canvas.height);

      const overlay = context.createLinearGradient(0, 0, canvas.width, canvas.height);
      overlay.addColorStop(0, "rgba(10, 10, 10, 0.08)");
      overlay.addColorStop(1, "rgba(255, 119, 91, 0.16)");
      context.fillStyle = overlay;
      context.fillRect(0, 0, canvas.width, canvas.height);

      drawProfilePanel(context, profile, position, canvas.width, canvas.height);

      const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";
      const quality = outputType === "image/jpeg" ? 0.92 : undefined;
      const dataUrl = canvas.toDataURL(outputType, quality);

      onProgress?.(100);
      resolve({ ok: true, dataUrl });
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ ok: false, error: "画像の読み込みに失敗しました。" });
    };

    img.src = objectUrl;
  });
}

export async function renderWithWorker(
  file: File,
  profile: KinkProfile,
  position: DrawingPosition,
  onProgress?: (percent: number) => void,
): Promise<RenderResult> {
  onProgress?.(10);

  if (!supportsWorkerCanvasRendering()) {
    return renderWithMainThread(file, profile, position, onProgress);
  }

  let buffer: ArrayBuffer;
  try {
    buffer = await file.arrayBuffer();
  } catch {
    return { ok: false, error: "画像ファイルの読み込みに失敗しました。" };
  }

  const workerResult = await new Promise<RenderResult>((resolve) => {
    const worker = new Worker(new URL("../workers/canvasWorker.ts", import.meta.url), {
      type: "module",
    });

    worker.onmessage = (event: MessageEvent<RenderResult>) => {
      resolve(event.data);
      worker.terminate();
    };

    worker.onerror = () => {
      resolve({ ok: false, error: "画像の合成中にエラーが発生しました。" });
      worker.terminate();
    };

    onProgress?.(35);
    // buffer の所有権を Worker に移譲（コピーなし）
    worker.postMessage({ buffer, mimeType: file.type, profile, position }, [buffer]);
  });

  if (!workerResult.ok && workerResult.error === BROWSER_UNSUPPORTED_ERROR) {
    return renderWithMainThread(file, profile, position, onProgress);
  }

  onProgress?.(100);
  return workerResult;
}
