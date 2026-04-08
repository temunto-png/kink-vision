"use client";

import { ChangeEvent, DragEvent, useEffect, useRef, useState } from "react";

type Props = {
  onImageSelected: (file: File, previewUrl: string) => void;
};

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 3 * 1024 * 1024;
const MAX_DIMENSION = 4096;

export function ImageUploader({ onImageSelected }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const validateAndSend = async (file: File) => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("JPEG / PNG / WebP のみアップロードできます。");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("ファイルサイズは3MB以下にしてください。");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    try {
      await new Promise<void>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          if (img.naturalWidth > MAX_DIMENSION || img.naturalHeight > MAX_DIMENSION) {
            reject(new Error(`画像の解像度が大きすぎます（最大 ${MAX_DIMENSION}px）。`));
          } else {
            resolve();
          }
        };
        img.onerror = () => reject(new Error("画像を読み込めませんでした。"));
        img.src = objectUrl;
      });
    } catch (err) {
      URL.revokeObjectURL(objectUrl);
      setError(err instanceof Error ? err.message : "画像の検証に失敗しました。");
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setPreviewUrl(objectUrl);
    setError(null);
    onImageSelected(file, objectUrl);
  };

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      void validateAndSend(file);
    }
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void validateAndSend(file);
    }
  };

  return (
    <div className="space-y-4">
      <div
        className={[
          "glass relative rounded-[28px] border border-dashed p-8 text-center transition",
          isDragging ? "border-flare bg-white/10" : "border-white/18",
        ].join(" ")}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
      >
        <input
          ref={inputRef}
          className="hidden"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={onChange}
        />

        <div className="mx-auto flex max-w-xl flex-col items-center gap-3">
          <div className="rounded-full border border-white/10 bg-white/8 px-4 py-1 text-xs uppercase tracking-[0.28em] text-orange-200/80">
            Image Upload
          </div>
          <h3 className="text-2xl font-bold text-white">画像をドラッグ&ドロップ</h3>
          <p className="max-w-lg text-sm leading-7 text-orange-50/78">
            JPEG / PNG / WebP に対応。ローカル画像のみを利用し、このページ上で合成します。
          </p>
          <button
            className="rounded-full bg-flare px-6 py-3 font-bold text-white transition hover:brightness-110"
            onClick={() => inputRef.current?.click()}
            type="button"
          >
            画像を選ぶ
          </button>
        </div>
      </div>

      <div className="rounded-[24px] border border-amber-300/30 bg-amber-50/90 p-4 text-sm leading-7 text-amber-950">
        読み込んだ画像はブラウザ内でのみ扱います。違法画像、公序良俗に反する画像、第三者の権利を侵害する画像の利用はしないでください。
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-300/30 bg-red-100/90 px-4 py-3 text-sm text-red-950">
          {error}
        </div>
      ) : null}

      {previewUrl ? (
        <div className="overflow-hidden rounded-[28px] border border-white/10">
          <img alt="アップロード画像のプレビュー" src={previewUrl} />
        </div>
      ) : null}
    </div>
  );
}
