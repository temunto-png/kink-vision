import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import Link from "next/link";
import { AgeGate } from "@/components/AgeGate";
import { CookieConsent } from "@/components/CookieConsent";
import { getServiceUrl } from "@/lib/shareUtils";
import "./globals.css";

const notoSansJP = Noto_Sans_JP({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const serviceUrl = getServiceUrl();

export const metadata: Metadata = {
  metadataBase: new URL(serviceUrl),
  title: "Kink Vision | 画像からランダムな性癖プロフィールを生成",
  description:
    "画像をアップロードして、ブラウザ上でランダムな性癖プロフィール画像を生成。結果は保存やXシェアができます。",
  openGraph: {
    title: "Kink Vision | 画像からランダムな性癖プロフィールを生成",
    description:
      "画像をアップロードして、ブラウザ上でランダムな性癖プロフィール画像を生成。結果は保存やXシェアができます。",
    type: "website",
    locale: "ja_JP",
    url: serviceUrl,
    images: [{ url: "/og-default.png", width: 1200, height: 630, alt: "Kink Vision" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kink Vision | 画像からランダムな性癖プロフィールを生成",
    description:
      "画像をアップロードして、ブラウザ上でランダムな性癖プロフィール画像を生成。結果は保存やXシェアができます。",
    images: ["/og-default.png"],
  },
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja" className={notoSansJP.className}>
      <body>
        <AgeGate />
        <div className="grid-backdrop min-h-screen bg-hero-grid">
          <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6 md:px-8">
            <Link className="text-lg font-bold tracking-[0.12em] text-white" href="/">
              Kink Vision
            </Link>
            <nav className="flex gap-4 text-sm text-orange-50/70">
              <Link href="/legal/terms">利用規約</Link>
              <Link href="/legal/privacy">プライバシー</Link>
              <Link href="/legal/disclaimer">免責事項</Link>
            </nav>
          </header>

          <main>{children}</main>

          <footer className="mx-auto mt-16 w-full max-w-6xl px-5 pb-24 text-sm text-orange-50/60 md:px-8">
            <div className="glass rounded-[28px] px-6 py-5">
              <p>Kink Vision はブラウザ内で画像を合成するジョーク系ジェネレーターです。</p>
            </div>
          </footer>
        </div>
        <CookieConsent />
      </body>
    </html>
  );
}
