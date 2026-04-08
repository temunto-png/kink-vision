const DEFAULT_SERVICE_URL = "https://kink-vision.pages.dev";

export function getServiceUrl() {
  return process.env.NEXT_PUBLIC_SERVICE_URL ?? DEFAULT_SERVICE_URL;
}

export function buildXShareUrl(serviceUrl: string) {
  const text = encodeURIComponent(
    `画像から性癖プロフィールを生成してみた。\nあなたも試してみる？\n${serviceUrl}\n#KinkVision #性癖透視`,
  );

  return `https://x.com/intent/tweet?text=${text}`;
}

export function buildXShareText(serviceUrl: string) {
  return `画像から性癖プロフィールを生成してみた。\nあなたも試してみる？\n${serviceUrl}\n#KinkVision #性癖透視`;
}

export function buildLineCopyUrl(serviceUrl: string) {
  return `${serviceUrl}?ref=share`;
}
