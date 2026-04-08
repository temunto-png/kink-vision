export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        reject(new Error("Base64 conversion failed."));
        return;
      }
      resolve(result);
    };

    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

export function base64ToBlob(base64: string, fallbackType: string) {
  const commaIndex = base64.indexOf(",");
  if (commaIndex === -1) {
    throw new Error("Invalid base64 data URL: missing comma separator.");
  }
  const meta = base64.slice(0, commaIndex);
  const body = base64.slice(commaIndex + 1);
  const mimeMatch = meta.match(/data:(.*?);base64/);
  const type = mimeMatch?.[1] ?? fallbackType;
  const binary = atob(body);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new Blob([bytes], { type });
}
