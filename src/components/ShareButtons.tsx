"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AdBanner } from "@/components/AdBanner";
import { buildXShareText, buildXShareUrl } from "@/lib/shareUtils";
import { clearImageSession } from "@/hooks/useImageSession";

type Props = {
  dataUrl: string;
  serviceUrl: string;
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

export function ShareButtons({ dataUrl, serviceUrl }: Props) {
  const router = useRouter();
  const [adVisible, setAdVisible] = useState(false);
  const [copied, setCopied] = useState(false);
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
      } else {
        // fallback: open X intent
        window.open(buildXShareUrl(serviceUrl), "_blank", "noopener,noreferrer");
      }
    } catch {
      // user cancelled or error — silently ignore
    } finally {
      setSharing(false);
      setAdVisible(true);
    }
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(`${serviceUrl}?ref=share`);
    setCopied(true);
    setAdVisible(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const retry = () => {
    clearImageSession();
    router.push("/");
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
          onClick={retry}
          type="button"
        >
          もう一度やる
        </button>
      </div>

      <button
        className="w-full rounded-full border border-dashed border-white/18 px-5 py-3 text-sm text-white/88 transition hover:bg-white/8"
        onClick={() => void copyLink()}
        type="button"
      >
        {copied ? "リンクをコピーしました" : "リンクをコピー"}
      </button>

      <AdBanner network="trafficjunky" size="desktop" slot="result-bottom" visible={adVisible} />
    </div>
  );
}
