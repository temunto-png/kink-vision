"use client";

import { useEffect, useState } from "react";
import { renderWithWorker } from "@/lib/canvasRenderer";
import { generateProfile } from "@/lib/stringGenerator";
import type { DrawingPosition, KinkProfile } from "@/types";

type Props = {
  imageFile: File;
  position: DrawingPosition;
  onComplete: (dataUrl: string, kinkData: KinkProfile) => void;
  onProgress: (percent: number) => void;
};

export function CanvasComposer({ imageFile, position, onComplete, onProgress }: Props) {
  const [isProcessing, setIsProcessing] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function run() {
      setIsProcessing(true);
      setError(null);

      const profile = generateProfile();
      const result = await renderWithWorker(imageFile, profile, position, onProgress);

      if (!active) {
        return;
      }

      if (!result.ok) {
        setError(result.error);
        setIsProcessing(false);
        return;
      }

      onComplete(result.dataUrl, profile);
      setIsProcessing(false);
    }

    void run();

    return () => {
      active = false;
    };
  }, [imageFile, onComplete, onProgress, position]);

  if (error) {
    return (
      <div className="rounded-[28px] border border-red-300/20 bg-red-100/90 p-5 text-red-950">
        {error}
      </div>
    );
  }

  if (!isProcessing) {
    return null;
  }

  return (
    <div className="glass rounded-[28px] p-6">
      <p className="text-sm uppercase tracking-[0.24em] text-orange-200/75">Generating</p>
      <h3 className="mt-2 text-2xl font-bold text-white">プロフィールを合成しています</h3>
      <p className="mt-3 text-sm leading-7 text-orange-50/78">
        画像はブラウザ内で処理されます。完了まで数秒かかる場合があります。
      </p>
      <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-full origin-left animate-pulse rounded-full bg-flare" />
      </div>
    </div>
  );
}
