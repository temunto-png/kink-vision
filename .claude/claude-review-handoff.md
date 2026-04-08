# Claude Code Review Handoff

最終更新: 2026-04-07

## 目的

`SPEC.md` をもとに、`Kink Vision` の MVP を Next.js 14 App Router で新規実装しました。  
このファイルは、Claude Code がレビューしやすいように、実装範囲・主要ファイル・確認済み事項・重点レビュー項目を整理した引き継ぎメモです。

## 今回実装した範囲

- Next.js 14 + TypeScript + Tailwind CSS の静的書き出し構成
- 画像アップロード UI
- 画像の `sessionStorage` 保存と `/result` への遷移
- ランダムな性癖プロフィール生成ロジック
- Web Worker 経由の Canvas 合成
- 結果画像の表示・保存・X シェア導線
- 年齢確認モーダル
- Cookie 同意バナー
- 法務ページ
- `robots.ts` / `sitemap.ts`
- Cloudflare Pages 用 `public/_headers`

## 主要ファイル

### アプリの入り口

- `src/app/page.tsx`
- `src/app/result/page.tsx`
- `src/app/layout.tsx`

### UI コンポーネント

- `src/components/ImageUploader.tsx`
- `src/components/CanvasComposer.tsx`
- `src/components/ResultCard.tsx`
- `src/components/ShareButtons.tsx`
- `src/components/AgeGate.tsx`
- `src/components/CookieConsent.tsx`
- `src/components/AdBanner.tsx`

### ロジック

- `src/lib/stringGenerator.ts`
- `src/lib/canvasRenderer.ts`
- `src/lib/drawingTable.ts`
- `src/lib/shareUtils.ts`
- `src/lib/base64Utils.ts`
- `src/hooks/useImageSession.ts`
- `src/workers/canvasWorker.ts`

### 設定・配信

- `package.json`
- `next.config.js`
- `public/_headers`
- `.env.example`

## 実装方針の要点

- `output: "export"` で静的出力前提
- 画像処理はサーバーに送らず、ブラウザ内で完結
- `/result` は URL パラメータではなく `sessionStorage` から画像を復元
- OGP は動的生成せず、固定の `og-default.svg` を利用
- 広告は本番タグ未投入で、プレースホルダー UI のみ実装

## ローカル確認結果

以下は実施済みです。

- `npm.cmd install`
- `npm.cmd run build`

ビルドは成功しました。`next build` で静的ページ生成まで完了しています。

## レビューで特に見てほしい点

### 1. Canvas / Worker まわり

- `src/workers/canvasWorker.ts` の `OffscreenCanvas` 依存が対象ブラウザで問題ないか
- `File` を Worker に `postMessage` する実装で互換性やパフォーマンス上の懸念がないか
- テキスト描画領域の計算が縦長画像・極端に小さい画像でも破綻しないか

### 2. App Router / CSR 境界

- `src/app/result/page.tsx` で `sessionStorage` 復元を `useMemo` ベースで扱っている点
- クライアントコンポーネント化の粒度が適切か
- hydration 上の違和感や将来の保守性に問題がないか

### 3. セッション保存戦略

- `src/hooks/useImageSession.ts` は Base64 で `sessionStorage` に保存
- 大きい画像では 5MB 制限に近づく可能性あり
- 仕様上は 10MB アップロード許可だが、保存時に上限超過するケースがあり得る
- この点は現状ハンドリングを厚くしていないので、設計として許容か見てほしい

### 4. 仕様適合性

- `SPEC.md` の方向性には沿っているが、広告タグ本実装や動的 OGP は未対応
- そのため、MVP として十分か、追加タスク前提かをレビュー視点で判断してほしい

## 既知の未完了・留意点

- 広告はプレースホルダーのみ
- TrafficJunky / AdSense / ExoClick の本番スクリプトは未挿入
- `public/fonts/` は未導入で、現在はシステムフォント寄りのフォールバック
- OGP 画像は `public/og-default.svg` の固定運用
- `next@14.2.33` は install 時に deprecated / security warning が出た

## 追加で見つかると嬉しい観点

- コンポーネント分割が適切か
- UI のアクセシビリティ上の穴
- Cloudflare Pages での静的配信時に詰まりそうな箇所
- 将来的に広告タグや解析タグを足したときに CSP が足りるか

## 参考ドキュメント

- `SPEC.md`
- `Display string.md`
- `Kink Vision.md`

## 一言メモ

今回は「レビューしやすい MVP をまず通す」ことを優先して、空のワークスペースから一気に立ち上げています。  
本番投入前レビューというよりは、次の改善サイクルに入る前の設計・実装レビューをお願いしたい状態です。
