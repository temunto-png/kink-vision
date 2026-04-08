# Code Review: Kink Vision MVP

**レビュー日**: 2026-04-08  
**対象**: `C:\tool\claude\Kink Vision\` 全ソースファイル

---

## Summary

MVP として必要な機能はほぼ網羅されており、コードの品質は全体的に良好。特に sessionStorage への保存・復元フローのエラーハンドリング、Web Worker への ArrayBuffer 所有権移譲、OffscreenCanvas を用いたサーバーレス合成、Hydration 対策としての `mounted` フラグ利用など、計画との整合性は高い。一方、Critical 問題が 1 件（OffscreenCanvas の Firefox 未対応フォールバック欠如）、Important 問題が 4 件存在し、これらを修正せずにデプロイすると一部ユーザーで黒画面またはエラーで終わるリスクがある。

---

## Issues

### #1 [Critical] OffscreenCanvas フォールバックなし

**File**: `src/workers/canvasWorker.ts:30`  
**Problem**: `buildCanvas()` は `new OffscreenCanvas(w, h)` を直接呼び出すが、Firefox 105 以前および一部モバイル WebView では `OffscreenCanvas` が Web Worker 内で利用不可。この環境では Worker 起動直後に例外が発生し `worker.onerror` が発火、ユーザーには「画像の合成中にエラーが発生しました」と表示されるだけで原因が分からない。iOS Safari は `OffscreenCanvas.convertToBlob()` が非対応（iOS 17 まで未実装）のため同様の問題が発生する。  
**Fix**:  
1. Worker 側の `self.onmessage` 先頭で `typeof OffscreenCanvas !== "undefined"` をチェックし、非対応時は `{ ok: false, error: "お使いのブラウザは未対応です。Chrome/Edge をお試しください。" }` を即座に `postMessage` して終了する。  
2. または `canvasRenderer.ts` 側で Worker を使わないフォールバックパス（メインスレッド上の `createImageBitmap` + `OffscreenCanvas`、それも非対応なら通常の `<canvas>` 要素）を用意する。  
3. `caniuse.com` でのターゲットブラウザシェアを確認し、サポート対象をサービス要件に明記する。

---

### #2 [Critical] iOS Safari での `convertToBlob` 非対応

**File**: `src/workers/canvasWorker.ts:88`  
**Problem**: `canvas.convertToBlob()` は iOS Safari 17.4 未満で Worker 内から呼び出せない（`TypeError: undefined is not a function`）。Worker 内で投げられた例外は `worker.onerror` でキャッチされるものの、エラーメッセージはユーザーに対して不透明なまま。iOS は対象ユーザーの相当数を占めると想定される。  
**Fix**: #1 と合わせてブラウザ能力チェックを実施。iOS 向けにはメインスレッドで `HTMLCanvasElement` → `canvas.toDataURL()` を利用するフォールバックパスを `canvasRenderer.ts` に追加する。

---

### #3 [Important] sessionStorage 上限超過の UX が不十分

**File**: `src/hooks/useImageSession.ts:13-20`  
**Problem**: `QuotaExceededError` は正しくキャッチされ日本語メッセージに変換されている（良い点）。しかし Base64 は元ファイルより約 33% 大きくなるため、10MB ファイルは約 13.3MB になる。sessionStorage の上限はブラウザ依存で一般的に 5MB 程度であり、実質的に 3MB 超の JPEG でも失敗する可能性がある。アップロード段階の 10MB 制限と sessionStorage 上限の間にギャップがあり、ユーザーはアップロード成功後に遷移で失敗するという混乱した体験になる。  
**Fix**: `saveImageToSession` の前に `file.size * 1.37 > 3.5 * 1024 * 1024`（安全マージン）を事前チェックし、保存前に警告またはブロックする。あるいは `ImageUploader.tsx` の `MAX_FILE_SIZE` を実効的な上限（約 3MB）に下げ、UI 上の表示も合わせる。

---

### #4 [Important] AgeGate が sessionStorage ベースで迂回可能

**File**: `src/components/AgeGate.tsx:6`  
**Problem**: 年齢確認の状態を `sessionStorage` に保存している。sessionStorage はタブを閉じるとクリアされる点では妥当だが、DevTools から `sessionStorage.setItem("age_confirmed", "true")` を実行するだけで即座に迂回できる。これは法的要件として年齢確認ゲートが求められる成人向けサービスにおいて問題になりうる。また `localStorage` ではなく `sessionStorage` を意図的に選んだ理由がコメントに記載されていない。  
**Fix**: MVPとして仕様に明示的に記載がなければ技術的迂回耐性の向上は後回しで良いが、少なくともコメントで「法的年齢確認の代替にならない」旨を記述し、将来的に Cookie ベース（`SameSite=Strict; Secure`）への移行を検討する。現状は「ジョークサービス」として最低限の実装として許容できるが、プライバシーポリシーにその限界を記述すべき。

---

### #5 [Important] sitemap.ts に `/result` が含まれている

**File**: `src/app/sitemap.ts:8`  
**Problem**: `/result` はユーザーが sessionStorage に画像を保存した後にのみ意味を持つページであり、直接アクセスすると「画像が見つかりませんでした」の空状態になる。この URL を sitemap に含めると検索クローラーが 200 OK の空エラーページをインデックスし、薄いコンテンツとして評価される。さらに `changeFrequency: "monthly"` と `priority: 0.6` が設定されているため、クローラーが繰り返し訪問する。  
**Fix**: sitemap の配列から `"/result"` を除外する。

---

### #6 [Important] `_headers` の CSP で `unsafe-inline` を script-src に許可している

**File**: `public/_headers:2`  
**Problem**: `script-src 'self' 'unsafe-inline' ...` は XSS 対策の要である CSP の script-src を実質的に無効化する。静的エクスポートである Next.js 14 App Router では `next/script` が挿入するインラインスクリプト（`__NEXT_DATA__` など）のために `'unsafe-inline'` が必要な場合はあるが、nonce または hash ベースの CSP に移行すべき。広告スクリプト（trafficjunky、googlesyndication）が入る前提でも、`'unsafe-inline'` は広すぎる。  
**Fix**: Next.js 静的出力では nonce ベース CSP は Edge Middleware なしでは困難なため、MVPとしては現状を許容しつつ `report-uri` または `report-to` ディレクティブを追加してCSP違反をモニタリングする体制を整える。長期的には `'unsafe-inline'` を削除し hash ベースに移行する。

---

### #7 [Important] Worker への progress 報告が粗すぎる

**File**: `src/lib/canvasRenderer.ts:9,34` / `src/app/result/page.tsx:57`  
**Problem**: `onProgress` のコールバックは 10% → 35% → 100% の 3 点しか更新されない。`CanvasComposer` のプログレスバーは実際には `animate-pulse` でのアニメーションになっており、数値 progress は `result/page.tsx` の「処理中... X%」テキストにしか使われていない。ユーザーは 35% のまま数秒固まったように見え、ハングアップと誤認するリスクがある。  
**Fix**: Worker からの中間 progress を追加するか、progress 表示を廃止してプログレスバーアニメーションだけに統一する（数値表示をなくす）。後者の方が実装コストが低くUXも自然。

---

### #8 [Minor] `ResultCard` でリスト key に配列インデックスを使用

**File**: `src/components/ResultCard.tsx:23`  
**Problem**: `key={index}` の使用。`formattedLines` は静的に生成されリスト順が変わることはないため実害は低いが、Reactのベストプラクティス違反。  
**Fix**: `key={line}` に変更する（各行の文字列はユニーク性が高い）。

---

### #9 [Minor] `layout.tsx` でサーバーサイドに `getServiceUrl()` を呼び出している

**File**: `src/app/layout.tsx:8`  
**Problem**: `const serviceUrl = getServiceUrl()` はモジュールトップレベルで呼ばれ、`process.env.NEXT_PUBLIC_SERVICE_URL` を参照する。`output: "export"` の静的ビルドでは環境変数はビルド時に埋め込まれるため実害はないが、`DEFAULT_SERVICE_URL` のフォールバックが `shareUtils.ts` にハードコードされている。環境変数を設定せずにビルドした場合に本番 URL でないものが埋め込まれるリスクがある。  
**Fix**: `.env.example` にあるように `NEXT_PUBLIC_SERVICE_URL` を必須変数として CI/CD パイプライン側で確認し、未設定ビルドを失敗させる仕組みを用意する。

---

### #10 [Minor] `ShareButtons` の広告表示制御ロジックが未接続

**File**: `src/components/ShareButtons.tsx:75`  
**Problem**: `adVisible` ステートは管理されているが、`<div data-ad-visible={adVisible} />` という属性付き div を出力するだけで実際の広告コンポーネントの表示切り替えに繋がっていない。`AdBanner` は `result/page.tsx` から `visible` prop に直接 `true` を渡して常時表示になっており、シェア後に広告を表示するという設計意図が実装されていない。  
**Fix**: `AdBanner` の `visible` を `ShareButtons` の `adVisible` ステートと連携させるか、`result/page.tsx` で `onShare` コールバックを通じてステートを管理する。MVP では広告はプレースホルダーのため優先度は低いが、設計意図との乖離をコメントで明記しておく。

---

### #11 [Minor] `canvasWorker.ts` がフォントを前提としている

**File**: `src/workers/canvasWorker.ts:54`  
**Problem**: `"Noto Sans JP", "Yu Gothic", sans-serif` をフォント指定しているが、Worker 内では `document.fonts` が存在しない。実際にはブラウザがシステムフォントを自動選択するため大きな問題にはならないが、Worker 内でのフォントロード（`FontFace` API）は Chromium 系のみサポートであり、想定フォントが確実に使われる保証がない。日本語テキストが豆腐（□）になるリスクはシステムに依存する。  
**Fix**: Cloudflare Pages でフォントファイルをホスティングし、Worker 内で `self.fonts.load()` を試みる実装を追加するか、フォント指定を `sans-serif` のみにシンプル化してシステムフォント任せにする方針を明確にする。

---

### #12 [Minor] `next@14.2.33` のセキュリティ警告

**File**: `package.json:12`  
**Problem**: next@14.2.33 は最新の 14.x ではなく、`npm audit` でセキュリティ警告が出る可能性がある（CVE-2025-29927 等 Next.js 14 系の middleware バイパス脆弱性が報告済み）。本プロジェクトは `output: "export"` で middleware を使用していないため直接的な影響は低いが、警告が CI を汚染する。  
**Fix**: `npm audit` を実行して脆弱性の有無を確認し、`next@14.2.x` の最新パッチリリースへ更新する。

---

### #13 [Minor] `ImageUploader` プレビュー画像に幅制限がない

**File**: `src/components/ImageUploader.tsx:135`  
**Problem**: `<img alt="..." src={previewUrl} />` に `className` や `style` で幅制限が指定されていない。4096px 幅の画像をアップロードすると、プレビューがレイアウトを破壊する可能性がある。  
**Fix**: `className="w-full h-auto"` を追加する。

---

## Verdict

**デプロイ保留（条件付き）**

Critical として分類した #1・#2（OffscreenCanvas / convertToBlob の iOS Safari・旧 Firefox 非対応）は、モバイルユーザーを中心に合成処理が完全に失敗する致命的な問題。これらを修正せずに公開した場合、対象ユーザーの一定割合がサービスを利用できない。

**デプロイ前の必須修正事項:**

1. `canvasWorker.ts` に `OffscreenCanvas` / `convertToBlob` の能力チェックと、非対応時の明確なエラーメッセージを追加する（最低限）
2. iOS Safari 向けのフォールバックパス（メインスレッド `HTMLCanvasElement` 合成）を `canvasRenderer.ts` に実装する
3. `sitemap.ts` から `/result` を除外する（SEO リスクを排除）
4. sessionStorage 上限超過防止として実効的なファイルサイズ上限を `ImageUploader.tsx` に追加する

#6（CSP の `unsafe-inline`）は MVPとして一旦許容可能だが、広告ネットワークのスクリプトを実装する前に対応計画を立てることを推奨。

その他の Minor 項目は次スプリントへの持ち越し可。
