"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const CONSENT_KEY = "cookie_consent";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(!localStorage.getItem(CONSENT_KEY));
  }, []);

  const handleConsent = (value: "granted" | "denied") => {
    localStorage.setItem(CONSENT_KEY, value);
    setVisible(false);
  };

  if (!visible) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-4xl -translate-x-1/2 rounded-[24px] border border-white/10 bg-[#120d0f]/90 p-5 shadow-2xl backdrop-blur">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-orange-200/75">
            Cookie Settings
          </p>
          <p className="mt-2 text-sm leading-6 text-orange-50/80">
            広告表示や計測のために Cookie を利用する場合があります。詳細は
            {" "}
            <Link className="underline decoration-white/30 underline-offset-4" href="/legal/privacy">
              プライバシーポリシー
            </Link>
            {" "}
            をご確認ください。
          </p>
        </div>

        <div className="flex gap-3">
          <button
            className="rounded-full border border-white/20 px-5 py-2 text-sm font-semibold text-white"
            onClick={() => handleConsent("denied")}
          >
            拒否する
          </button>
          <button
            className="rounded-full bg-white px-5 py-2 text-sm font-bold text-ink"
            onClick={() => handleConsent("granted")}
          >
            同意する
          </button>
        </div>
      </div>
    </div>
  );
}
