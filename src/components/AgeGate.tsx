"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const AGE_KEY = "age_confirmed";

export function AgeGate() {
  const [confirmed, setConfirmed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setConfirmed(sessionStorage.getItem(AGE_KEY) === "true");
    setMounted(true);
  }, []);

  const accept = () => {
    sessionStorage.setItem(AGE_KEY, "true");
    setConfirmed(true);
  };

  const reject = () => {
    window.location.href = "https://www.google.com";
  };

  // mounted 前はモーダルのみ表示してコンテンツをブロック
  if (!mounted) {
    return (
      <div className="fixed inset-0 z-[9999] bg-black" aria-hidden="true" />
    );
  }

  if (confirmed) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 px-4">
      <div className="glass w-full max-w-xl rounded-[28px] p-8 text-center shadow-glow">
        <p className="mb-3 text-sm uppercase tracking-[0.3em] text-orange-200/80">Age Check</p>
        <h2 className="text-3xl font-bold text-white">18歳以上の方のみご利用ください</h2>
        <p className="mt-4 text-sm leading-7 text-orange-50/82">
          このサービスには成人向けの表現を含む可能性があります。18歳未満の方は利用できません。
          利用前に、各種法務ページもあわせてご確認ください。
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            className="rounded-full bg-flare px-6 py-3 font-bold text-white transition hover:brightness-110"
            onClick={accept}
          >
            18歳以上です
          </button>
          <button
            className="rounded-full border border-white/20 px-6 py-3 font-bold text-white transition hover:bg-white/8"
            onClick={reject}
          >
            18歳未満です
          </button>
        </div>

        <div className="mt-6 flex justify-center gap-5 text-sm text-orange-50/70">
          <Link href="/legal/terms">利用規約</Link>
          <Link href="/legal/privacy">プライバシー</Link>
          <Link href="/legal/disclaimer">免責事項</Link>
        </div>
      </div>
    </div>
  );
}
