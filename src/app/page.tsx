"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AgeGate } from "@/components/AgeGate";
import { ImageUploader } from "@/components/ImageUploader";
import { saveImageToSession, savePositionToSession } from "@/hooks/useImageSession";
import type { DrawingPosition } from "@/types";

const positions: Array<{ value: DrawingPosition; label: string; detail: string }> = [
  { value: "top-left", label: "左上", detail: "顔や被写体から少し離したいとき" },
  { value: "top-right", label: "右上", detail: "SNSで一番見慣れた配置" },
  { value: "bottom-left", label: "左下", detail: "縦写真の抜け感を残しやすい" },
  { value: "bottom-right", label: "右下", detail: "最も自然に収まりやすい" },
];

export default function HomePage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [position, setPosition] = useState<DrawingPosition>("bottom-right");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const canProceed = useMemo(() => Boolean(file && previewUrl), [file, previewUrl]);

  const handleGenerate = async () => {
    if (!file) {
      return;
    }

    setSaving(true);
    setSaveError(null);
    try {
      await saveImageToSession(file);
      savePositionToSession(position);
      router.push("/result");
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "セッションへの保存に失敗しました。");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-10 pt-8 md:px-8 md:pt-12">
      <AgeGate />
      <section className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-6">
          <div className="space-y-4">
            <p className="text-sm uppercase tracking-[0.3em] text-orange-200/72">Viral Image Generator</p>
            <h1 className="max-w-3xl text-4xl font-black leading-tight text-white md:text-6xl">
              画像から
              <span className="text-[#ff9a7d]">性癖プロフィール</span>
              を作る。
            </h1>
            <p className="max-w-2xl text-base leading-8 text-orange-50/78 md:text-lg">
              アップロードした画像にランダムなプロフィールを重ねて、保存やシェアまで一気に完了。
              処理はブラウザ上で行うため、サーバーに画像を送らずに楽しめます。
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              "画像はブラウザ内でのみ処理",
              "ワンクリックで保存・共有",
              "成人向けの注意表記つき",
            ].map((item) => (
              <div key={item} className="glass rounded-[22px] px-4 py-4 text-sm text-orange-50/80">
                {item}
              </div>
            ))}
          </div>

          <ImageUploader
            onImageSelected={(selectedFile, nextPreviewUrl) => {
              setFile(selectedFile);
              setPreviewUrl(nextPreviewUrl);
            }}
          />
        </div>

        <div className="space-y-6">
          <section className="glass rounded-[32px] p-6 md:p-8">
            <p className="text-sm uppercase tracking-[0.24em] text-orange-200/72">Layout</p>
            <h2 className="mt-3 text-2xl font-bold text-white">文字の配置を選ぶ</h2>
            <div className="mt-5 grid gap-3">
              {positions.map((item) => (
                <button
                  key={item.value}
                  className={[
                    "rounded-[22px] border px-5 py-4 text-left transition",
                    position === item.value
                      ? "border-flare bg-white/10"
                      : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]",
                  ].join(" ")}
                  onClick={() => setPosition(item.value)}
                  type="button"
                >
                  <div className="font-semibold text-white">{item.label}</div>
                  <div className="mt-1 text-sm text-orange-50/70">{item.detail}</div>
                </button>
              ))}
            </div>

            <button
              className={[
                "mt-6 w-full rounded-full px-6 py-4 text-base font-bold transition",
                canProceed
                  ? "bg-flare text-white hover:brightness-110"
                  : "cursor-not-allowed bg-white/10 text-white/45",
              ].join(" ")}
              disabled={!canProceed || saving}
              onClick={() => void handleGenerate()}
              type="button"
            >
              {saving ? "準備中..." : "結果を生成する"}
            </button>

            {saveError ? (
              <div className="mt-3 rounded-2xl border border-red-300/30 bg-red-100/90 px-4 py-3 text-sm text-red-950">
                {saveError}
              </div>
            ) : null}
          </section>

          <section className="glass rounded-[32px] p-6 md:p-8">
            <p className="text-sm uppercase tracking-[0.24em] text-orange-200/72">How It Works</p>
            <ol className="mt-4 space-y-4 text-sm leading-7 text-orange-50/78">
              <li>1. 画像を選びます。</li>
              <li>2. 文字の位置を選びます。</li>
              <li>3. ランダム生成されたプロフィールを保存またはシェアします。</li>
            </ol>
          </section>
        </div>
      </section>
    </div>
  );
}
