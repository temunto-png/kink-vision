"use client";

import { useState } from "react";
import { AdBanner } from "@/components/AdBanner";
import { buildXShareText, buildXShareUrl } from "@/lib/shareUtils";

type Props = {
  dataUrl: string;
  serviceUrl: string;
  onRetry: () => void;
};

function getMimeAndExt(dataUrl: string): { mime: string; ext: string } {
  if (dataUrl.startsWith("data:image/png")) return { mime: "image/png", ext: "png" };
  return { mime: "image/jpeg", ext: "jpg" };
}

async function dataUrlToFile(dataUrl: string): Promise<File> {
  const { mime, ext } = getMimeAndExt(dataUrl);
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return new File([blob], `kink-vision-result.${ext}`, { type: mime });
}

export function ShareButtons({ dataUrl, serviceUrl, onRetry }: Props) {
  const [adVisible, setAdVisible] = useState(false);
  const [sharing, setSharing] = useState(false);

  const { ext } = getMimeAndExt(dataUrl);

  const nativeShare = async () => {
    setSharing(true);
    try {
      const file = await dataUrlToFile(dataUrl);
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          text: buildXShareText(serviceUrl),
        });
      } else if (navigator.share) {
        await navigator.share({
          url: serviceUrl,
          text: buildXShareText(serviceUrl),
        });
      } else {
        window.open(buildXShareUrl(serviceUrl), "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        window.open(buildXShareUrl(serviceUrl), "_blank", "noopener,noreferrer");
      }
    } finally {
      setSharing(false);
      setAdVisible(true);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <button
          className="rounded-full bg-white px-5 py-3 font-bold text-ink transition hover:scale-[1.02] disabled:opacity-60"
          disabled={sharing}
          onClick={() => void nativeShare()}
          type="button"
        >
          {sharing ? "共有中..." : "シェア"}
        </button>
        <a
          className="rounded-full border border-white/18 px-5 py-3 text-center font-bold text-white transition hover:bg-white/8"
          download={`kink-vision-result.${ext}`}
          href={dataUrl}
          onClick={() => setAdVisible(true)}
        >
          画像を保存
        </a>
        <button
          className="rounded-full border border-white/18 px-5 py-3 font-bold text-white transition hover:bg-white/8"
          onClick={onRetry}
          type="button"
        >
          もう一度やる
        </button>
      </div>

      <AdBanner network="trafficjunky" size="desktop" slot="result-bottom" visible={adVisible} />
    </div>
  );
}
