import { base64ToBlob, fileToBase64 } from "@/lib/base64Utils";
import type { DrawingPosition } from "@/types";

const SESSION_KEY = "kv_image_b64";
const SESSION_TYPE_KEY = "kv_image_type";
const POSITION_KEY = "kv_position";

export async function saveImageToSession(file: File) {
  const base64 = await fileToBase64(file);
  try {
    sessionStorage.setItem(SESSION_KEY, base64);
    sessionStorage.setItem(SESSION_TYPE_KEY, file.type);
  } catch (err) {
    if (err instanceof DOMException && err.name === "QuotaExceededError") {
      throw new Error(
        "画像が大きすぎてセッションに保存できませんでした。より小さい画像を使用してください。"
      );
    }
    throw err;
  }
}

export function restoreImageFromSession() {
  const base64 = sessionStorage.getItem(SESSION_KEY);
  const type = sessionStorage.getItem(SESSION_TYPE_KEY);

  if (!base64 || !type) {
    return null;
  }

  const blob = base64ToBlob(base64, type);
  const extension = type.split("/")[1] ?? "png";

  return new File([blob], `kink-vision.${extension}`, { type });
}

export function clearImageSession() {
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_TYPE_KEY);
  sessionStorage.removeItem(POSITION_KEY);
}

export function savePositionToSession(position: DrawingPosition) {
  sessionStorage.setItem(POSITION_KEY, position);
}

export function restorePositionFromSession(): DrawingPosition {
  const value = sessionStorage.getItem(POSITION_KEY);

  if (
    value === "top-right" ||
    value === "top-left" ||
    value === "bottom-right" ||
    value === "bottom-left"
  ) {
    return value;
  }

  return "bottom-right";
}
