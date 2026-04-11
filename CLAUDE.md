# Kink Vision — プロジェクト設定

## 概要

性癖透視 Webサービス（Kink Vision）の Next.js 実装。成人向けコンテンツのため AdSense 不可。

## 技術スタック

- **Framework**: Next.js 14 App Router + TypeScript + Tailwind CSS
- **Export**: `output: "export"` 必須（`next export` コマンドは廃止済み。`next.config.js` の設定で行う）
- **Build output**: `out/` ディレクトリ（`.next/` ではない）
- **Hosting**: Cloudflare Pages（`kink-vision.pages.dev`）
- **Font**: `next/font/google` (Noto Sans JP, weight 400/700) — CSP `font-src 'self'` 対応済み

## 重要な制約

| 制約 | 内容 |
|------|------|
| `next export` 禁止 | `next.config.js` に `output: "export"` で設定すること |
| CSP | `public/_headers` で管理（`next.config.js` の `headers()` は静的エクスポート時無効） |
| 広告 | 成人コンテンツのため AdSense 審査不可。TrafficJunky が第1候補（審査待ち） |
| OGP | 静的OGPのみ（`/public/og-default.png` 1200×630）。個人化OGPは非対応 |

## ホスティング設定

- ビルドコマンド: `npm run build`
- 出力ディレクトリ: `out`
- Node バージョン: 20（`.node-version` で指定済み）

## デプロイ状況

- URL: `https://kink-vision.pages.dev`
- GitHub: `https://github.com/temunto-png/kink-vision.git`
- TrafficJunky 審査: 申請待ち
