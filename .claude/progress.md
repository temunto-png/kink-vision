# Kink Vision — セッション進捗

最終更新: 2026-04-11 (セッション5)

## 完了事項

- [x] 概要設計書 (`Kink Vision.md`) の読み込み・分析
- [x] 文字列生成仕様 (`Display string.md`) の読み込み・分析
- [x] サービス設計の方針決定（2段階チェーンアプローチ）
- [x] **Stage 1プロンプト作成完了** → `prompt-stage1.md`
- [x] **SPEC.md 生成完了** → `SPEC.md` (2026-04-07)
- [x] **SPEC.md 敵対的レビュー完了** (2026-04-07) → 12項目の問題点を特定

## 決定事項

| 項目 | 決定内容 |
|------|----------|
| アプローチ | 2段階チェーン（Claude Code → SPEC.md → Codex） |
| 役割分担 | 設計: Claude Code / 実装: Codex / 人間: 不要 |
| 収益モデル | 広告収入のみ（AdSense or 成人向け広告ネットワーク） |
| ホスティング | AIが最安値で選定（Cloudflare Pages候補） |
| サービス名 | 性癖透視 |
| プロジェクト名 | Kink Vision |

## 未完了 / 次のアクション

- [x] `prompt-stage1.md` を実行 → `SPEC.md` 生成済み (2026-04-07)
- [x] SPEC.md の敵対的レビュー実施 (2026-04-07)
- [x] **OGP問題**: 静的OGPを正式採用（ADRとしてSPECに記載済み）
- [x] **名誉毀損リスク**: 「自撮り写真のみ」UI警告をImageUploaderに設計追加
- [x] **CSP `headers()` バグ修正**: `public/_headers` に統一、タスク27を🔴に昇格
- [x] **広告ネットワーク優先順**: TrafficJunky第1候補に変更
- [x] **キャッチコピー3案**: SPEC section 9-3に記載済み
- [x] **利用規約禁止事項**: 「他者写真の無断使用禁止」を明示追加
- [x] **キャッチコピー確定**: A案「あなたの性癖、バレてます。」→ OGP・metadata に反映済み
- [x] **第2回敵対的レビュー完了 (2026-04-07)**: 14項目特定・全修正済み
  - リロード白画面 → sessionStorage Base64保存フック設計追加
  - worker-src CSP欠落 → `public/_headers` に追記
  - Noto Sans JPサブセット化 → 手順・目標150KB以下を明記
  - connect-src不足 → 広告ネットワーク全ホストを追加
  - 初体験年齢最小値10歳 → 16歳に修正
  - 収益試算・KPI → 損益分岐点表を追加（目標: 月10万PV）
  - キャッチコピー誇大広告リスク → サブコピーで期待値調整を指示
  - sort()偏り → Fisher-Yatesに修正
  - PNG透過黒背景 → 白背景コンポジット手順を追加
  - 広告タイミング → 結果表示直後に変更
  - Xアカウント停止リスク → LINEシェア・コピーリンクボタン追加
  - next export廃止 → 禁止事項としてタスクリスト冒頭に明記
  - 年齢確認ゲートUI → エンタメトーンのコピー設計に変更
  - SEO戦略 → sitemap.xml・robots.txt・canonical設定を追加
- [x] **MVP実装完了 (Codex)**: Next.js 14 App Router + TypeScript + Tailwind CSS、ビルド成功
- [x] **コードレビュー実施 (2026-04-08)**: Critical 2件・Important 4件を特定 → `.claude/code-review-results.md` に詳細保存
- [x] **Codexレビュー反映 (2026-04-08, セッション3)**:
  - OGP参照修正: `og-default.png`（1200×630）を生成・配置、layout.tsxの参照を修正
  - Web Share API実装: モバイルで画像Blobをネイティブ共有シート経由で直接投稿可能に。デスクトップはX intent fallback
  - ダウンロードMIME修正: ファイル名を `image/png` → `.png` / `image/jpeg` → `.jpg` と動的切り替え
  - AdBanner刷新: プレースホルダー文言を完全削除、非表示時は`null`返却、`visible={adVisible}`接続済み
  - ビルド成功確認済み
- [x] **Gitリポジトリ初期化・初回push (2026-04-08)**:
  - リモート: https://github.com/temunto-png/kink-vision.git
  - 48ファイル、初回コミット `73ead12`

- [x] **iOS Safari フォールバック修正 (2026-04-08, セッション4)**:
  - `canvasWorker.ts`: `createImageBitmap()` / `canvas.convertToBlob()` のランタイム失敗時に `BROWSER_UNSUPPORTED` を返すよう修正
  - `canvasRenderer.ts`: フォールバック (`renderWithMainThread`) は既に正しく実装済み → 変更不要
  - `sitemap.ts`: `/result` は元々含まれていない → 変更不要
  - `ImageUploader.tsx`: `MAX_FILE_SIZE` は既に 3MB → 変更不要
  - ビルド成功確認済み

- [x] **Cloudflare Pages 設定 (2026-04-08, セッション4)**:
  - `.node-version` (Node 20) 作成
  - ビルド設定: コマンド `npm run build` / 出力ディレクトリ `out`（`output: "export"` のため `.next` ではなく `out`）
  - 残作業: Cloudflare Pages ダッシュボードで GitHub 連携・ビルド設定を手動入力（URL確定後 TrafficJunky 申請）
- [x] **Noto Sans JP サブセット化 (2026-04-08, セッション4)**:
  - `layout.tsx` に `next/font/google` (Noto_Sans_JP, weight 400/700, display swap) 追加
  - `globals.css` の手動 font-family 宣言を `inherit` に変更（next/font のクラスに委譲）
  - unicode-range 分割 woff2 を自己ホスト → ブラウザは必要チャンクのみ取得（CSP: `font-src 'self'` 対応済み）
  - ビルド成功確認済み

## 未完了 / 次のアクション

- [x] **Cloudflare Pages デプロイ完了 (2026-04-08)**: `kink-vision.pages.dev` にデプロイ成功
  - Worker として誤作成されたプロジェクトを削除し Pages として再作成
  - ビルド設定: `npm run build` / 出力ディレクトリ `out`
- [ ] **TrafficJunky 審査申請**: URL `https://kink-vision.pages.dev` で申請可能

## セッション5 (2026-04-11) — Claude Code 設定ヘルスチェック結果

### 修正タスク（優先順）

| 優先度 | タスク | 詳細 |
|--------|--------|------|
| 🔴 Critical | ~~`settings.local.json` を `.gitignore` に追加~~ | ✅ 完了 (2026-04-11) |
| 🟠 Structural | ~~`defaultMode` を `bypassPermissions` → `acceptEdits` に変更~~ | ✅ 完了 (2026-04-11) |
| 🟡 Incremental | ~~プロジェクト直下に `CLAUDE.md` を作成~~ | ✅ 完了 (2026-04-11) |

### 修正手順メモ

**`.gitignore` に追加:**
```
.claude/settings.local.json
```

**`settings.local.json` の `defaultMode` 変更:**
```json
{
  "permissions": {
    "defaultMode": "acceptEdits",
    "allow": [ ... 現行リストを維持 ... ]
  }
}
```

**プロジェクト `CLAUDE.md` に記載すべき内容:**
- Next.js 14 App Router + `output: "export"` 必須（`next export` 廃止のため `output: "export"` を next.config で設定）
- ビルド出力: `out/` ディレクトリ（`.next/` ではない）
- ホスティング: Cloudflare Pages（`kink-vision.pages.dev`）
- フォント: `next/font/google` (Noto Sans JP) — CSP `font-src 'self'` 対応済み
- 成人向けコンテンツのため AdSense 不可、TrafficJunky 審査待ち

## コードレビュー結果 (2026-04-08)

詳細: `.claude/code-review-results.md`

**全体評価**: コード品質は良好、SPEC適合性も高い。Critical 2件を修正すればデプロイ可能水準。

### Critical（デプロイブロッカー）

| # | 問題 | ファイル |
|---|------|---------|
| 1 | `OffscreenCanvas` がiOS Safari 17.4未満で動作しない | `src/workers/canvasWorker.ts` |
| 2 | `convertToBlob()` も同じくiOS Safari未対応 | `src/workers/canvasWorker.ts` |

### Important（デプロイ前推奨）

| # | 問題 | 対処 |
|---|------|------|
| 3 | sessionStorage実効上限~3MB vs アップロード上限10MB | `MAX_FILE_SIZE`を3MBに引き下げ |
| 5 | `sitemap.ts`に`/result`が含まれSEO上の問題 | 配列から削除 |
| 6 | CSP `unsafe-inline`でXSS対策が実質無効 | MVP許容範囲、`report-uri`追加推奨 |
| 10 | `adVisible`ステートが`AdBanner`に未接続 | シェア後広告表示が設計通りに動かない |

### 必須修正 4件

1. `canvasWorker.ts` — `OffscreenCanvas`/`convertToBlob`能力チェック追加
2. `canvasRenderer.ts` — iOS Safari向けフォールバック合成パス実装
3. `sitemap.ts` — `/result`を削除
4. `ImageUploader.tsx` — `MAX_FILE_SIZE`をsessionStorage上限に合わせて引き下げ

---

## 敵対的レビュー結果 (2026-04-07)

SPEC.md を CEO・エンジニア・マーケターの3視点で敵対的レビュー実施。

### 修正優先度サマリー

| # | 問題 | 深刻度 | 対応方針 |
|---|------|--------|----------|
| 1 | OGP画像が個人化されずバイラルしない | 🔴 致命的 | Cloudflare Workers or R2でサーバーサイド合成を設計に追加 |
| 2 | 名誉毀損・Xポリシー違反リスク（第三者顔写真への合成） | 🔴 致命的 | 法務レビュー。「顔写真非推奨」のUI警告を設計に組み込む |
| 3 | `next export` でCSP `headers()` が無効になる | 🔴 実装バグ | `public/_headers` ファイルに統一。SPEC タスク2を修正 |
| 4 | キャッチコピーが未決定（CVR直結） | 🔴 重大 | SPECにコピー候補3案を記載し選定 |
| 5 | 収益試算が存在しない（損益分岐点不明） | 🟠 重要 | PV×RPM損益表を追加 |
| 6 | Noto Sans JPフルセット(4〜5MB)がLCPを破壊 | 🟠 重要 | サブセット化の指示をSPECに追加 |
| 7 | ページリロード時にFileオブジェクト消失（白画面） | 🟠 重要 | sessionStorageへのBase64一時保存等を設計に追加 |
| 8 | 年齢確認ゲートで30〜50%離脱リスク（コピー・デザイン未定） | 🟡 中程度 | コピーとデザイン指示を具体化 |
| 9 | 広告タイミングが「シェア直後」= ユーザー離脱直前で最悪 | 🟡 中程度 | 結果生成完了直後への変更を検討 |
| 10 | sessionStorageの年齢確認は法的実効性ゼロ | 🟡 中程度 | 制約として明記。実効手段の代替案を検討 |
| 11 | AdSense「第1候補」は成人コンテンツで99%審査落ち | 🟡 中程度 | TrafficJunkyを第1候補に変更。AdSenseはベストエフォート |
| 12 | `unsafe-inline` CSPはXSS防止効果ほぼゼロ | 🟡 中程度 | nonce-based CSPへの移行を検討。制約として明記 |

### 主要論点の詳細

**最重要: OGP問題**
- XシェアにはデフォルトOGP画像（サービスロゴ）しか表示されない
- 個人化された合成カードが拡散されないため、バイラル設計の核心が機能しない
- 解決策候補: Cloudflare Workers（無料10万req/日）でCanvas合成しR2に保存してURLを発行
- 意思決定が必要: サーバーサイド合成を導入するか、制約として受け入れるか

**法的リスク**
- 第三者の顔写真 + 性癖プロフィール合成 = 名誉毀損・侮辱罪リスク
- X/TwitterのNCEI（非合意的露骨画像）ポリシー違反でアカウント停止→バイラルチャネル消滅
- 利用規約の「禁止事項」だけでは防御不十分

**収益現実**
- TrafficJunky初期RPMは$0.3〜$1（SPECの$2〜$15は最適化後）
- 審査期間1ヶ月間は収益ゼロ
- 月10万PVで月収$30〜$100程度。事業として成立するPV目標の設定が必要

## ファイル構成

```
Kink Vision/
├── Kink Vision.md       # 概要設計書（原本）
├── Display string.md    # 文字列生成仕様（原本）
└── prompt-stage1.md     # Claude Code向けStage 1プロンプト（作成済み）
```

## Stage 1プロンプトの構成

`prompt-stage1.md` は以下5ブロックで構成:
1. ペルソナ定義（CEO・エンジニア・マーケター3役同時）
2. プロジェクトブリーフ
3. CEO指令（収益KPI・広告戦略・法的リスク・コスト管理）
4. エンジニア指令（技術選定・Canvas仕様・パフォーマンス・セキュリティ）
5. マーケター指令（バイラルループ・Xシェア・CRO・広告配置）

出力仕様: Codexが即実装できる10セクション構成の `SPEC.md`
