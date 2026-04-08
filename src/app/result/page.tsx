"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CanvasComposer } from "@/components/CanvasComposer";
import { ResultCard } from "@/components/ResultCard";
import { ShareButtons } from "@/components/ShareButtons";
import { restoreImageFromSession, restorePositionFromSession } from "@/hooks/useImageSession";
import { getServiceUrl } from "@/lib/shareUtils";
import type { DrawingPosition, KinkProfile } from "@/types";

export default function ResultPage() {
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [position, setPosition] = useState<DrawingPosition>("bottom-right");

  useEffect(() => {
    setImageFile(restoreImageFromSession());
    setPosition(restorePositionFromSession());
    setSessionLoaded(true);
  }, []);

  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [profile, setProfile] = useState<KinkProfile | null>(null);
  const [progress, setProgress] = useState(0);

  if (!sessionLoaded) {
    return null;
  }

  if (!imageFile) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
        <div className="glass rounded-[32px] p-8 text-center">
          <h1 className="text-3xl font-bold text-white">画像が見つかりませんでした</h1>
          <p className="mt-4 text-sm leading-7 text-orange-50/78">
            ページを再読み込みした場合は、保存済みのセッションが失われている可能性があります。
          </p>
          <Link
            className="mt-6 inline-flex rounded-full bg-flare px-6 py-3 font-bold text-white"
            href="/"
          >
            トップへ戻る
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-5 py-8 md:px-8 md:py-12">
      <section className="space-y-3">
        <p className="text-sm uppercase tracking-[0.28em] text-orange-200/72">Result</p>
        <h1 className="text-4xl font-black text-white md:text-5xl">生成されたプロフィール</h1>
        {!dataUrl ? (
          <p className="text-sm text-orange-50/75">処理中... {progress}%</p>
        ) : (
          <p className="text-sm text-orange-50/75">保存かシェアで次のアクションへ進めます。</p>
        )}
      </section>

      {!dataUrl ? (
        <CanvasComposer
          imageFile={imageFile}
          onComplete={(nextDataUrl, nextProfile) => {
            setDataUrl(nextDataUrl);
            setProfile(nextProfile);
          }}
          onProgress={setProgress}
          position={position}
        />
      ) : null}

      {dataUrl && profile ? (
        <>
          <ResultCard dataUrl={dataUrl} kinkProfile={profile} />
          <ShareButtons dataUrl={dataUrl} serviceUrl={getServiceUrl()} />
        </>
      ) : null}
    </div>
  );
}
