# SPEC.md — 性癖透視 (Kink Vision)

> **対象読者:** Codex（実装エージェント）。このドキュメントを読んで即座に実装を開始できるレベルで記述する。
> **生成日:** 2026-04-07
> **バージョン:** 1.0

---

## 1. アーキテクチャ決定記録 (ADR)

### 1-1. フレームワーク: Next.js 14 (App Router / SSG)

**選定理由:**
- SSG + クライアントサイドCanvas処理の組み合わせが最適。サーバー費用ゼロ。
- `next export` で完全静的ファイルを生成 → Cloudflare Pages直接デプロイ可能。
- OGP metadataをビルド時に静的生成できる（`generateMetadata`）。
- Astroはエコシステムが小さく、RemixはEdge Workerが必要になりコスト増。

**ビルド設定:**
```js
// next.config.js
output: "export"
images: { unoptimized: true }
```

### 1-2. ホスティング: Cloudflare Pages

**選定理由:**

| 項目 | Cloudflare Pages | Vercel | GitHub Pages |
|------|-----------------|--------|--------------|
| 月額コスト | $0（無料枠: 無制限リクエスト） | $0〜（制限あり） | $0（静的のみ） |
| CDN | グローバル300+拠点 | グローバル | GitHub CDN |
| 成人コンテンツ | 法的コンテンツは許可 | 禁止 | 禁止 |
| カスタムドメイン | 無料 | 無料 | 無料 |

**結論:** Cloudflare Pagesを採用。Vercelは成人コンテンツ禁止のため不可。

**スケール時コスト試算:**
- 月100万PV: $0（Cloudflare Pagesは無制限）
- 月1000万PV: $0〜$20（Cloudflare Pro検討: $20/月）

### 1-3. OGP戦略: 静的OGP採用（意思決定済み）

**決定:** サーバーサイドOGP画像合成（Cloudflare Workers + R2）は**採用しない**。静的OGPのまま運用する。

**理由:**
- Cloudflare Workers合成は実装複雑度が大幅に増加する（Workers + R2 + Canvas API + URL管理）
- 初期MVPとしてシンプルな静的OGPで十分
- バイラルは画像よりもシェア文言（テキスト）と体験の面白さで牽引する

**制約として明記:**
- XシェアにはサービスデフォルトOGP画像のみ表示される（個人化カードは表示されない）
- これはアーキテクチャ上の既知の制約であり、将来のv2対応候補

---

### 1-4. 広告ネットワーク

**第1候補: TrafficJunky**
- URL: trafficjunky.com
- RPM: $0.3〜$1（初期） / $2〜$15（最適化後）
- 理由: Pornhub運営の広告ネットワーク。審査基準が成人コンテンツ前提。初期RPMは低いが審査が現実的。
- 審査期間: 約1ヶ月。その期間は収益ゼロと見込む。
- **推奨: まずTrafficJunkyで審査申請し、並行してAdSenseも申請する。**

**第2候補: Google AdSense**
- RPM: $1〜$5（一般）/ 成人コンテンツは審査で却下の可能性が高い（99%）
- ベストエフォートで申請。通過した場合のみ有効化する。

**第3候補（フォールバック）: ExoClick**
- RPM: $1〜$8
- グローバル対応・API連携可能・GDPR準拠。

**広告設置戦略:** 結果表示直後に自動表示（シェア/保存後ではない）。強制ポップアップ・インタースティシャル禁止。

### 1-5. 収益試算・損益分岐点

| 月間PV | TrafficJunky RPM $0.5 | RPM $1.0 | RPM $2.0 |
|--------|----------------------|----------|----------|
| 1万PV  | $5（750円）           | $10      | $20      |
| 10万PV | $50（7,500円）        | $100     | $200     |
| 50万PV | $250（37,500円）      | $500     | $1,000   |
| 100万PV| $500（75,000円）      | $1,000   | $2,000   |

**審査期間（約1ヶ月）は収益ゼロ前提。**

**現実的なKPI設定:**
- **Xバイラル1回成功（1万RT）**: 推定50〜200万PV流入（短期）
- **月収$100（副業として最低ライン）**: TrafficJunky RPM $1想定で **月10万PV** が目標
- **バズなし場合のオーガニック流入**: SEO・SNS共に期待値低。バイラル前提のビジネスモデル。

**結論:** 1回のバズで損益は回収可能。継続収益化には複数回のバイラルが必要。

---

## 2. ディレクトリ構成

```
kink-vision/
├── public/
│   ├── fonts/                    # Noto Sans JP (woff2) ローカルコピー
│   │   └── NotoSansJP-Bold.woff2
│   ├── og-default.png            # デフォルトOGP画像 (1200×630)
│   └── favicon.ico
├── src/
│   ├── app/
│   │   ├── layout.tsx            # ルートレイアウト（CSP設定・OGP基本meta）
│   │   ├── page.tsx              # トップページ（年齢確認ゲート）
│   │   ├── result/
│   │   │   └── page.tsx          # 結果ページ（Canvas描画・シェアボタン）
│   │   ├── legal/
│   │   │   ├── terms/page.tsx    # 利用規約
│   │   │   ├── privacy/page.tsx  # プライバシーポリシー
│   │   │   └── disclaimer/page.tsx # 免責事項
│   │   └── globals.css
│   ├── components/
│   │   ├── AgeGate.tsx           # 年齢確認モーダル
│   │   ├── ImageUploader.tsx     # ドラッグ&ドロップ対応アップローダー
│   │   ├── CanvasComposer.tsx    # Canvas合成メインコンポーネント
│   │   ├── ResultCard.tsx        # 結果カード表示
│   │   ├── ShareButtons.tsx      # X/保存ボタン群
│   │   ├── AdBanner.tsx          # 広告バナー（非同期・フォールバック付き）
│   │   └── CookieConsent.tsx     # Cookieバナー（GDPR準拠）
│   ├── lib/
│   │   ├── stringGenerator.ts    # 文字列生成ロジック
│   │   ├── canvasRenderer.ts     # Canvas描画ロジック（Web Worker呼び出し）
│   │   ├── drawingTable.ts       # レスポンシブ描画テーブル定義
│   │   └── shareUtils.ts         # Xシェア URL生成
│   ├── data/
│   │   └── kinkData.ts           # Display string.md の全データJSON定義
│   ├── workers/
│   │   └── canvasWorker.ts       # Canvas処理 Web Worker
│   ├── hooks/
│   │   ├── useAgeGate.ts         # 年齢確認状態管理
│   │   ├── useImageProcess.ts    # 画像処理状態管理
│   │   └── useImageSession.ts    # sessionStorage Base64保存/復元（リロード対策）
│   └── types/
│       └── index.ts              # 共通型定義
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## 3. コンポーネント仕様

### 3-1. `AgeGate.tsx`

**責務:** 初回訪問時に18歳以上確認を強制する。通過しないとサービスへ進めない。

**Props:** なし

**状態:**
- `confirmed: boolean` — sessionStorageに保存。セッション中はゲートを再表示しない。

**ロジック:**
```ts
// sessionStorageキー: "age_confirmed"
// "true" が存在する場合はゲートをスキップ
// 「18歳以上です」ボタン → sessionStorage.setItem("age_confirmed", "true") → ゲート非表示
// 「18歳未満です」ボタン → window.location.href = "https://www.google.com"
```

**UI要件:**
- 背景全体をブロックするオーバーレイ（z-index: 9999）
- サービス名・コンセプト・注意事項を表示
- 免責事項ページへのリンクを含む

---

### 3-2. `ImageUploader.tsx`

**責務:** ユーザーの画像を受け取り、File APIでObjectURLを生成してプレビュー表示する。

**Props:**
```ts
onImageSelected: (file: File, previewUrl: string) => void
```

**状態:**
- `isDragging: boolean` — ドラッグ中のビジュアルフィードバック用
- `previewUrl: string | null`

**ロジック:**
- `accept="image/jpeg,image/png,image/webp"` のみ許可
- ファイルサイズ上限: 10MB。超過時はエラートースト表示。
- ObjectURL生成: `URL.createObjectURL(file)`
- コンポーネントアンマウント時に `URL.revokeObjectURL()` でメモリ解放
- **サーバー送信なし。処理はメモリ上のみ。** この旨をUI上に「📱 画像はお使いのデバイス上でのみ処理されます」と表示する。

**⚠️ 法的リスク対応（必須表示）:**

アップローダーUI上部に以下の警告文を常時表示する（非表示不可）:
```
⚠️ ご自身の写真のみアップロードしてください
他者の写真を無断でアップロードすることは
名誉毀損・プライバシー侵害にあたる場合があります。
```

- 文字色: 黄色（警告カラー）、背景: 薄いアンバー（`bg-amber-50 border-amber-300`）
- フォントサイズ: `text-sm`（読み飛ばさないサイズで表示）
- この警告文はドラッグ&ドロップ領域の**上**に配置する（UXフロー上必ず目に入る位置）

---

### 3-3. `CanvasComposer.tsx`

**責務:** 画像とランダム生成文字列をCanvas上で合成し、結果DataURLを返す。

**Props:**
```ts
imageFile: File
position: "top-right" | "top-left" | "bottom-right" | "bottom-left"
onComplete: (dataUrl: string, kinkData: KinkProfile) => void
onProgress: (percent: number) => void
```

**状態:**
- `isProcessing: boolean`
- `error: string | null`

**ロジック:**
1. `stringGenerator.generateProfile()` でKinkProfileを生成
2. Web Worker (`canvasWorker.ts`) に `{ imageFile, profile, position }` を送信
3. Worker完了後、DataURLを受け取り `onComplete` を呼ぶ
4. エラー時は `onProgress` を停止し `error` にセット

---

### 3-4. `ResultCard.tsx`

**責務:** 合成済みカード画像の表示。

**Props:**
```ts
dataUrl: string
kinkProfile: KinkProfile
```

**UI要件:**
- 画像を画面幅100%（max-width: 600px、中央揃え）で表示
- `<img>` タグで表示（alt属性: "あなたの性癖プロフィール"）

---

### 3-5. `ShareButtons.tsx`

**責務:** X共有・画像保存・再試行の3ボタン。

**Props:**
```ts
dataUrl: string
serviceUrl: string
```

**ボタン定義:**
```ts
// 1. 「Xでシェアする」
//   → shareUtils.buildXShareUrl(serviceUrl) を開く（新しいタブ）
//   → ボタン押下後に AdBanner を visible にする（広告表示トリガー）

// 2. 「画像を保存する」
//   → <a download="seiheki-tousha.png" href={dataUrl}> をプログラム生成してクリック
//   → ボタン押下後に AdBanner を visible にする

// 3. 「もう一度やる」
//   → router.push("/") で トップに戻る
//   → ObjectURLをrevokeする
```

---

### 3-6. `AdBanner.tsx`

**責務:** 広告バナーの非同期表示。

**Props:**
```ts
visible: boolean
network: "adsense" | "trafficjunky" | "exoclick"
slot: "result-bottom" | "footer"
size: "mobile" | "desktop"
```

**ロジック:**
- `visible=false` の間は `display:none`（DOM内に存在するが非表示）
- `visible=true` になった瞬間に広告スクリプトを非同期でロード
- ロード失敗または3秒タイムアウト時: フォールバック表示（自社CTA: 「友達の写真でも試す→」）
- 広告コンテナは固定サイズ（mobile: 320×50, desktop: 728×90）でCLSを防ぐ

---

### 3-6b. `useImageSession.ts` — sessionStorage画像管理フック

**責務:** ページリロード時の白画面問題を防ぐ。FileオブジェクトをBase64に変換してsessionStorageに保存・復元する。

```ts
const SESSION_KEY = "kv_image_b64";
const SESSION_TYPE_KEY = "kv_image_type";

// 保存（透視するボタン押下時に呼ぶ）
export async function saveImageToSession(file: File): Promise<void> {
  const base64 = await fileToBase64(file);
  sessionStorage.setItem(SESSION_KEY, base64);
  sessionStorage.setItem(SESSION_TYPE_KEY, file.type);
}

// 復元（/resultページ初期化時に呼ぶ）
export function restoreImageFromSession(): File | null {
  const base64 = sessionStorage.getItem(SESSION_KEY);
  const type = sessionStorage.getItem(SESSION_TYPE_KEY);
  if (!base64 || !type) return null;
  const blob = base64ToBlob(base64, type);
  return new File([blob], "image", { type });
}

// クリア（もう一度やるボタン押下時）
export function clearImageSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_TYPE_KEY);
}
```

**注意:**
- Base64変換でファイルサイズが約1.33倍になる。10MBファイルは約13MBのsessionStorage使用。
- sessionStorageの上限は概ね5〜10MB（ブラウザ依存）。アップロード上限を**5MB**に引き下げること（10MB→5MB）。
- `fileToBase64` / `base64ToBlob` はユーティリティ関数として `src/lib/base64Utils.ts` に実装する。

---

### 3-7. `CookieConsent.tsx`

**責務:** GDPR/個人情報保護法対応のCookieバナー。

**ロジック:**
- `localStorage["cookie_consent"]` が存在しない場合のみ表示
- 「同意する」: `localStorage.setItem("cookie_consent", "granted")` → 広告スクリプト有効化
- 「拒否する」: `localStorage.setItem("cookie_consent", "denied")` → 広告スクリプト無効化（フォールバック表示のみ）

---

## 4. データフロー

```
[トップページ]
    │
    ├─ AgeGate表示（sessionStorage未確認時）
    │       └─ 確認 → sessionStorage["age_confirmed"] = "true"
    │
    ├─ CookieConsent表示（localStorage未確認時）
    │
    ├─ ImageUploader: ファイル選択
    │       └─ URL.createObjectURL(file) → previewUrl
    │
    ├─ 「透視する」ボタン押下
    │       └─ ① FileをBase64に変換してsessionStorageに保存
    │          ② router.push("/result")
    │          ※ Context経由のみでのfile渡しは禁止（リロード時に消えて白画面になる）
    │
[結果ページ]
    │
    ├─ sessionStorageからBase64を読み込んでBlobに復元
    │       └─ 存在しない場合（直接アクセス・セッション切れ）→ router.push("/") でトップへ
    │
    ├─ CanvasComposer: Web Workerに処理委譲
    │       ├─ stringGenerator.generateProfile() → KinkProfile
    │       ├─ canvasWorker.ts: 画像読み込み → Canvas合成 → DataURL生成
    │       └─ onComplete(dataUrl, kinkProfile)
    │
    ├─ ResultCard: dataUrlを <img> で表示（＋広告バナーを同時表示 ← 結果生成完了直後）
    │
    ├─ ShareButtons表示（3ボタン）
    │       └─ 「もう一度やる」→ sessionStorageクリア → router.push("/")
    │
    └─ AdBanner: result-bottomスロット（ResultCard表示と同時に visible=true）
```

---

## 5. Canvas描画仕様

### 5-1. レスポンシブ描画テーブル

画像の短辺（min(width, height)）に基づいてパラメータを決定する。

```ts
// src/lib/drawingTable.ts

export type DrawingParams = {
  fontSize: number        // px
  lineHeight: number      // px
  padding: number         // テキスト領域内側余白 px
  bgAlpha: number         // 半透明背景の透明度 (0〜1)
  bgPaddingX: number      // 背景矩形の横余白 px
  bgPaddingY: number      // 背景矩形の縦余白 px
  offsetX: number         // テキスト領域の端からのオフセット px（画像幅比率ではなく固定px）
  offsetY: number         // テキスト領域の端からのオフセット px
}

export const DRAWING_TABLE: { maxShortSide: number; params: DrawingParams }[] = [
  {
    maxShortSide: 480,    // スマホ縦 (〜480px)
    params: {
      fontSize: 13,
      lineHeight: 20,
      padding: 8,
      bgAlpha: 0.65,
      bgPaddingX: 10,
      bgPaddingY: 6,
      offsetX: 12,
      offsetY: 12,
    },
  },
  {
    maxShortSide: 768,    // タブレット (481〜768px)
    params: {
      fontSize: 16,
      lineHeight: 26,
      padding: 12,
      bgAlpha: 0.65,
      bgPaddingX: 14,
      bgPaddingY: 8,
      offsetX: 16,
      offsetY: 16,
    },
  },
  {
    maxShortSide: 1200,   // デスクトップ (769〜1200px)
    params: {
      fontSize: 20,
      lineHeight: 32,
      padding: 16,
      bgAlpha: 0.65,
      bgPaddingX: 18,
      bgPaddingY: 10,
      offsetX: 24,
      offsetY: 24,
    },
  },
  {
    maxShortSide: Infinity, // 高解像度 (1201px〜)
    params: {
      fontSize: 26,
      lineHeight: 42,
      padding: 20,
      bgAlpha: 0.65,
      bgPaddingX: 24,
      bgPaddingY: 14,
      offsetX: 32,
      offsetY: 32,
    },
  },
];

export function getDrawingParams(imageWidth: number, imageHeight: number): DrawingParams {
  const shortSide = Math.min(imageWidth, imageHeight);
  return DRAWING_TABLE.find((t) => shortSide <= t.maxShortSide)!.params;
}
```

### 5-2. Canvas描画手順 (canvasWorker.ts 内)

```ts
// 1. ImageBitmapを生成（Workerで使用可能）
const bitmap = await createImageBitmap(imageBlob);

// 2. Canvasサイズを画像に合わせる
canvas.width = bitmap.width;
canvas.height = bitmap.height;

// 3. 白背景を先に塗る（PNG透過部分がJPEG変換で黒背景になるのを防ぐ）
ctx.fillStyle = "#FFFFFF";
ctx.fillRect(0, 0, canvas.width, canvas.height);

// 4. 画像を描画
ctx.drawImage(bitmap, 0, 0);

// 5. DrawingParamsを取得
const params = getDrawingParams(bitmap.width, bitmap.height);

// 6. テキスト配列を構築
const lines = buildTextLines(profile); // 5項目 → string[]

// 7. テキスト幅の最大値を計算
ctx.font = `bold ${params.fontSize}px "Noto Sans JP"`;
const maxTextWidth = Math.max(...lines.map(l => ctx.measureText(l).width));

// 8. 背景矩形の寸法計算
const bgWidth  = maxTextWidth + params.bgPaddingX * 2;
const bgHeight = lines.length * params.lineHeight + params.bgPaddingY * 2;

// 9. position別の描画座標計算
// "top-right":     x = canvas.width - bgWidth - params.offsetX,  y = params.offsetY
// "top-left":      x = params.offsetX,                            y = params.offsetY
// "bottom-right":  x = canvas.width - bgWidth - params.offsetX,  y = canvas.height - bgHeight - params.offsetY
// "bottom-left":   x = params.offsetX,                            y = canvas.height - bgHeight - params.offsetY

// 10. 半透明背景矩形を描画
ctx.fillStyle = `rgba(0, 0, 0, ${params.bgAlpha})`;
ctx.fillRect(bgX, bgY, bgWidth, bgHeight);

// 11. テキストを1行ずつ描画（白色）
ctx.fillStyle = "#FFFFFF";
ctx.textBaseline = "top";
lines.forEach((line, i) => {
  ctx.fillText(line, bgX + params.bgPaddingX, bgY + params.bgPaddingY + i * params.lineHeight);
});

// 12. DataURLとして返す
return canvas.toDataURL("image/jpeg", 0.92);
```

### 5-3. Noto Sans JP サブセット化（必須）

フルセットwoff2は **4〜5MB** あり、LCPを壊滅させる。Canvas描画に必要な文字だけのサブセットを生成すること。

**対象文字セット:**
- ひらがな全文字
- カタカナ全文字
- 半角英数字・記号（ASCII）
- `kinkData.ts` で使用している漢字（「経験」「人数」「初体験」「最後」等、使用文字を網羅）
- 数字（0〜9）

**サブセット生成コマンド（ビルドスクリプトに組み込む）:**
```bash
# pip install fonttools brotli
pyftsubset NotoSansJP-Bold.ttf \
  --output-file=public/fonts/NotoSansJP-Bold-subset.woff2 \
  --flavor=woff2 \
  --unicodes="U+0020-007E,U+3000-30FF,U+4E00-9FAF" \
  --text-file=scripts/subset-chars.txt
```

**目標:** サブセット後 **150KB以下**。`scripts/subset-chars.txt` に実際に使用する全文字を列挙する。

---

### 5-4. フォント読み込み (Workerでの対応)

```ts
// Workerスコープでは FontFace API が使用可能
// ⚠️ 相対パスはWorkerスコープで解決できないため、絶対URLを使うこと
const font = new FontFace(
  "Noto Sans JP",
  `url(${self.location.origin}/fonts/NotoSansJP-Bold-subset.woff2)`
);
await font.load();
self.fonts.add(font);
```

---

## 6. 文字列生成ロジック仕様

### 6-1. データ定義 (`src/data/kinkData.ts`)

```ts
export const EXPERIENCE_CATEGORIES = ["0～10", "20～80", "100～300", "数えてない"] as const;

export const EXPERIENCE_RANGES: Record<string, [number, number] | null> = {
  "0～10":    [0, 10],
  "20～80":   [20, 80],
  "100～300": [100, 300],
  "数えてない": null,
};

export const LAST_TIME_OPTIONS = [
  "10分前", "昨日", "3日前", "1週間前", "1か月前", "3か月前", "半年前", "1年以上前",
] as const;

export const WANT_TO_DO_LIST = [
  "足コキ", "アナル", "異物挿入", "淫語", "飲尿", "オナニー", "騎乗位", "キス",
  "拘束", "ごっくん", "3P・4P", "潮吹き", "シックスナイン", "縛り・緊縛", "羞恥",
  "触手", "即ハメ", "ディルド", "手コキ", "電マ", "パイズリ", "バイブ", "辱め",
  "バック", "罵倒", "鼻フック", "ハメ撮り", "フィスト", "フェラ", "放尿・お漏らし",
  "ポルチオ", "ローター", "性器ピアス", "落書き", "タトゥー", "拡張", "露出", "アナル舐め",
] as const;

export const WANT_TO_BE_DONE_LIST = [
  "アナル", "異物挿入", "イラマチオ", "飲尿", "オナニー", "監禁", "顔射", "浣腸",
  "顔面騎乗", "騎乗位", "キス", "クンニ", "拘束", "拷問", "ごっくん", "3P・4P",
  "縛り・緊縛", "羞恥", "スパンキング", "即ハメ", "電マ", "中出し", "バイブ", "辱め",
  "バック", "罵倒", "鼻フック", "ハメ撮り", "フィスト", "フェラ", "ぶっかけ", "放置",
  "放尿・お漏らし", "ポルチオ", "指マン", "蝋燭", "ローション・オイル", "ローター", "アナル舐め",
] as const;
```

### 6-2. 生成関数 (`src/lib/stringGenerator.ts`)

```ts
export type KinkProfile = {
  experienceCount: string;    // "37人" or "数えてない"
  firstExperience: string;    // "16歳"
  lastTime: string;           // "3日前"
  wantToDo: [string, string, string];
  wantToBeDone: [string, string, string];
};

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickRandomN<T>(arr: readonly T[], n: number): T[] {
  // ⚠️ sort(() => Math.random() - 0.5) は統計的偏りが生じるため使用禁止
  // Fisher-Yates シャッフルを使うこと
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, n);
}

export function generateProfile(): KinkProfile {
  // 経験人数
  const category = pickRandom(EXPERIENCE_CATEGORIES);
  const range = EXPERIENCE_RANGES[category];
  const experienceCount = range
    ? `${randomInt(range[0], range[1])}人`
    : "数えてない";

  // 初体験（最小16歳: 10歳などの生成は法的・社会的リスクがあるため下限を設定）
  const firstAge = randomInt(16, 25);
  const firstExperience = `${firstAge}歳`;

  // 最後にした日
  const lastTime = pickRandom(LAST_TIME_OPTIONS);

  // したい×3
  const wantToDo = pickRandomN(WANT_TO_DO_LIST, 3) as [string, string, string];

  // されたい×3
  const wantToBeDone = pickRandomN(WANT_TO_BE_DONE_LIST, 3) as [string, string, string];

  return { experienceCount, firstExperience, lastTime, wantToDo, wantToBeDone };
}

export function buildTextLines(profile: KinkProfile): string[] {
  return [
    `経験人数　：${profile.experienceCount}`,
    `初体験　　：${profile.firstExperience}`,
    `最後にした：${profile.lastTime}`,
    `したい　　：${profile.wantToDo.join("、")}`,
    `されたい　：${profile.wantToBeDone.join("、")}`,
  ];
}
```

---

## 7. 広告統合仕様

### 7-1. 設置位置

| スロット名 | 表示場所 | サイズ (mobile / desktop) |
|-----------|---------|--------------------------|
| `result-bottom` | 結果カード + 3ボタンの直下 | 320×50 / 728×90 |
| `footer` | フッター上部 | 320×50 / 728×90 |

### 7-2. ロードタイミング

```
Canvas合成完了 → onComplete(dataUrl, kinkProfile) が呼ばれる
    → ResultCard を表示する（ユーザーが結果を見る瞬間）
    → 同時に AdBanner.visible = true → 広告ロード開始
    → useEffect で広告スクリプトを動的に<script>タグ挿入
    → setTimeout(0) でレンダリングをブロックしない
```

**変更理由:** 「シェア/保存ボタン押下後」は用事が済んだ離脱フェーズ。結果表示直後が最もエンゲージメントが高く、Impressionが最大化できる。

### 7-3. フォールバック処理

```ts
// AdBanner.tsx 内
const AD_TIMEOUT_MS = 3000;

useEffect(() => {
  if (!visible) return;

  const timer = setTimeout(() => {
    setShowFallback(true); // 広告コンテナが空のままなら自社CTA表示
  }, AD_TIMEOUT_MS);

  loadAdScript(network, slot).then(() => {
    clearTimeout(timer);
  }).catch(() => {
    setShowFallback(true);
  });

  return () => clearTimeout(timer);
}, [visible]);
```

**フォールバック表示内容:**
```
もう一度やってみる？ 🔮
↓↓↓ 別の写真で試す ↓↓↓
[もう一度やるボタン]
```
※「友達の写真で試す」「他人の写真」を促す文言は使用禁止（名誉毀損リスク対応）。

### 7-4. AdSense実装スニペット

```html
<!-- layout.tsx の <head> 内（条件付きロード） -->
{cookieConsent === "granted" && (
  <Script
    async
    src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXX"
    crossOrigin="anonymous"
    strategy="lazyOnload"
  />
)}
```

---

## 8. 法的コンプライアンス実装仕様

### 8-1. 年齢確認ゲート

- **表示タイミング:** `app/layout.tsx` の最上位で `AgeGate` を render。全ページ共通。
- **保持方法:** `sessionStorage["age_confirmed"] = "true"`（タブを閉じると消える。意図的。）
- **UI文言（エンタメトーンで離脱を最小化）:**
  ```
  🔮 あなたの性癖、バレてます。

  本サービスは18歳以上の方を対象とした
  エンターテインメントコンテンツです。

  続けるには年齢をご確認ください。

  [✓ 18歳以上です。入場する →]       ← メインボタン（大・目立つ色）
  [18歳未満のため退出する]            ← サブリンク（小・控えめ）
  ```
- **デザイン指針:**
  - 背景: ダークグラデーション（ミステリアス感）
  - メインボタン: 高コントラスト（CTAとして明確に）
  - 「退出する」は目立たせすぎない（小さいテキストリンクで可）
  - これだけで離脱率を10〜20%改善できる（無機質なアラート風から脱却）
- **利用規約リンク:** ゲート内に `/legal/terms` リンクを表示

### 8-2. 免責事項（必須表示）

全ページのフッターに以下を表示:
```
本サービスが生成するコンテンツはすべてランダムなフィクションであり、
実際の個人の性的嗜好・行動・属性とは無関係です。
エンターテインメント目的のみを想定しており、特定の個人の誹謗・中傷を目的としていません。
```

### 8-3. プライバシーポリシー要件 (`/legal/privacy`)

必須記載項目:
1. 収集する情報: Cookie（広告目的）/ アップロード画像（サーバー未送信の明記）
2. 広告事業者（Google AdSense / TrafficJunky）のCookie使用について
3. オプトアウト方法
4. 問い合わせ先
5. 最終更新日

### 8-4. 利用規約要件 (`/legal/terms`)

必須記載項目:
1. 18歳以上限定である旨
2. 生成コンテンツはフィクションである旨
3. 禁止事項:
   - **第三者（他者）の写真を本人の同意なく使用すること**（明示的に禁止と記載）
   - 本サービスはご自身（利用者本人）の写真のみを対象としている旨
   - 生成コンテンツを特定の個人に紐づけてSNS等に投稿・共有すること
4. 免責事項（利用者が禁止事項に違反した場合の責任は利用者に帰属する旨）
5. 準拠法（日本法）

### 8-5. Cookie同意バナー

- 初回訪問時に画面下部にバナー表示
- GDPR対応: 広告Cookieは同意後のみ有効
- `localStorage["cookie_consent"]` で状態管理
- リンク: プライバシーポリシーへ

### 8-6. Content Security Policy

**⚠️ 実装上の注意:** `output: "export"` (SSG) では `next.config.js` の `headers()` が**無効**になる。
CSPは `public/_headers`（Cloudflare Pages専用ヘッダーファイル）に記述すること。

```
# public/_headers
/*
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://pagead2.googlesyndication.com https://www.googletagmanager.com https://s.trafficjunky.net; img-src 'self' data: blob:; font-src 'self'; style-src 'self' 'unsafe-inline'; worker-src 'self'; connect-src 'self' https://pagead2.googlesyndication.com https://adservice.google.com https://s.trafficjunky.net https://www.trafficjunky.net https://exoclick.com; frame-src https://googleads.g.doubleclick.net
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
/*.js
  Cache-Control: public, max-age=31536000, immutable
/*.css
  Cache-Control: public, max-age=31536000, immutable
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
```

**追加理由:**
- `worker-src 'self'` — Web Workerを使うCanvasComposerがCSPにブロックされるのを防ぐ（必須）
- `connect-src` 拡充 — 広告ネットワークのビーコン・トラッキングへの通信を許可（これがないと広告計測がゼロになる）

**制約:** `'unsafe-inline'` はXSS防止効果が低いが、広告ネットワークスクリプトとの互換性のため現状維持。nonce-based CSPはSSG非対応のため採用不可。この制約はアーキテクチャ上の既知の限界として明記する。

---

## 9. OGP・シェア機能仕様

### 9-1. 静的OGP設定 (`app/layout.tsx`)

```ts
export const metadata: Metadata = {
  title: "性癖透視 | あなたの性癖、バレてます。",
  description: "あなたの性癖、バレてます。写真1枚でわかる、本当の性癖診断。",
  openGraph: {
    title: "性癖透視 | あなたの性癖、バレてます。",
    description: "あなたの性癖、バレてます。写真1枚でわかる、本当の性癖診断。",
    images: [{ url: "/og-default.png", width: 1200, height: 630 }],
    type: "website",
    locale: "ja_JP",
  },
  twitter: {
    card: "summary_large_image",
    title: "性癖透視 | あなたの性癖、バレてます。",
    description: "あなたの性癖、バレてます。写真1枚でわかる、本当の性癖診断。",
    images: ["/og-default.png"],
  },
};
```

**注意:** 合成済みカード画像 (DataURL) をog:imageに設定することはX側でキャッシュ取得できないため、静的OGP画像を使用する。シェアされたポストには動的カード画像ではなく、サービスのデフォルトOGP画像が表示される（これは許容範囲）。

### 9-2. Xシェア機能 (`src/lib/shareUtils.ts`)

```ts
export function buildXShareUrl(serviceUrl: string): string {
  const text = encodeURIComponent(
    `私の性癖を透視されてしまった…🔮\nあなたも試してみて👇\n${serviceUrl} #性癖透視 #KinkVision`
  );
  return `https://x.com/intent/tweet?text=${text}`;
}
```

**ボタン押下時の処理:**
```ts
const handleXShare = () => {
  const url = buildXShareUrl(SERVICE_URL);
  window.open(url, "_blank", "noopener,noreferrer");
  setAdVisible(true); // 広告表示トリガー
};
```

### 9-3. キャッチコピー（要選定）

以下3案から1つ選定し、OGP画像・トップページファーストビュー・シェア文言に統一して使用する。

**✅ 決定: A案「あなたの性癖、バレてます。」**

| 案 | キャッチコピー | 採否 |
|----|--------------|------|
| A | あなたの性癖、バレてます。 | ✅ **採用** |
| B | 写真一枚で、本性お見通し。 | 不採用 |
| C | 隠しても無駄。透視されます。 | 不採用 |

**使用箇所:**
- `public/og-default.png` のキャッチコピーテキスト
- トップページ (`app/page.tsx`) のファーストビュー見出し下サブテキスト
- `app/layout.tsx` の `description` meta（OGP・Twitter Card）

**⚠️ 運用上の注意:** 「バレてます」は断定型のため、ランダム生成とわかった際に「詐欺っぽい」と受け取られるリスクがある。サービスがネタ系エンタメであることをトップページFVのサブコピーで明示し、期待値を調整すること。例: 「※AIが独断と偏見でランダム診断します」など小さく添える。

---

### 9-4. 「結果をもう一度見る」URL設計

- 生成結果はURLパラメーターで再現しない（ランダム生成のため）
- 代わりに `/result` ページに戻れるよう「もう一度やる（別の写真で試す）」ボタンを設置
- sessionStorageに画像が残っている間は「結果に戻る」リンクを表示可能

---

### 9-5. バイラルチャネルリスクヘッジ

**リスク:** XのNCEIポリシー違反でシェア機能・アカウントが停止された場合、バイラルチャネルが完全消滅する。

**対策（MVP後対応でよいが設計段階で意識する）:**

| チャネル | 実装コスト | 期待値 |
|---------|----------|--------|
| X（現行） | 実装済み | 高（メインチャネル） |
| LINEシェア | 低（URL scheme） | 中（クローズドだがCTR高） |
| コピーリンク | 極低 | 低〜中 |

**最低限:** 「リンクをコピー」ボタンをShareButtonsに追加する（Xが止まっても口コミ経由で流入できる）。

---

### 9-6. SEO戦略

**前提:** 成人向けコンテンツはGoogle検索での上位表示が難しい（セーフサーチ・ポリシー制限）。SEOはメインチャネルにならない。

**ただし最低限の対策は行う:**
- `robots.txt` で全クロールを許可（デフォルト）
- `sitemap.xml` を生成・配置（Next.js 14の `app/sitemap.ts` で自動生成）
- ページタイトル・descriptionはキーワードを含める（「性癖診断」「性癖テスト」等）
- Canonicalタグを設定する

**期待値:** SEO単体での流入は限定的。バズった際の被リンク流入・ブランド検索流入をキャッチする程度。

---

## 10. Codex実装タスクリスト

優先度: 🔴 必須 / 🟡 重要 / 🟢 任意

> **⚠️ Codexへの重要注意事項:**
> - `next export` コマンドは **Next.js 14で廃止済み**。`next.config.js` に `output: "export"` を設定し `next build` を実行すること。絶対に `next export` を実行しないこと。
> - CSPは `next.config.js` の `headers()` に書かないこと（SSGでは無効）。`public/_headers` に記述すること。
> - ファイルアップロード上限は **5MB**（sessionStorage制約のため10MBから変更）。

### Phase 1: プロジェクト基盤

| # | タスク | 対象ファイル | 優先度 |
|---|--------|------------|--------|
| 1 | Next.js 14プロジェクト初期化（App Router / TypeScript / Tailwind CSS） | `package.json`, `next.config.js` | 🔴 |
| 2 | `next.config.js` に `output: "export"` を設定（`next export` コマンドは廃止済みのため使用禁止。CSPも `next.config.js` に書かないこと） | `next.config.js` | 🔴 |
| 3 | Noto Sans JP Bold のサブセットwoff2を生成・配置し、`globals.css` で @font-face 定義（目標150KB以下） | `globals.css`, `public/fonts/`, `scripts/` | 🔴 |
| 4 | `src/data/kinkData.ts` に全データ定数を定義 | `src/data/kinkData.ts` | 🔴 |
| 5 | `src/types/index.ts` に `KinkProfile`, `DrawingPosition`, `AdSlot` 型を定義 | `src/types/index.ts` | 🔴 |

### Phase 2: ロジック層

| # | タスク | 対象ファイル | 優先度 |
|---|--------|------------|--------|
| 6 | `src/lib/stringGenerator.ts` に `generateProfile()` と `buildTextLines()` を実装 | `src/lib/stringGenerator.ts` | 🔴 |
| 7 | `src/lib/drawingTable.ts` にレスポンシブ描画テーブルと `getDrawingParams()` を実装 | `src/lib/drawingTable.ts` | 🔴 |
| 8 | `src/workers/canvasWorker.ts` にCanvas合成処理を実装（FontFace読み込み含む） | `src/workers/canvasWorker.ts` | 🔴 |
| 9 | `src/lib/canvasRenderer.ts` にWorker呼び出しラッパーを実装 | `src/lib/canvasRenderer.ts` | 🔴 |
| 10 | `src/lib/shareUtils.ts` に `buildXShareUrl()` と `buildLineCopyUrl()` を実装 | `src/lib/shareUtils.ts` | 🔴 |
| 10b | `src/lib/base64Utils.ts` に `fileToBase64` / `base64ToBlob` を実装 | `src/lib/base64Utils.ts` | 🔴 |
| 10c | `src/hooks/useImageSession.ts` を実装（sessionStorage画像保存・復元・クリア） | `src/hooks/useImageSession.ts` | 🔴 |

### Phase 3: コンポーネント層

| # | タスク | 対象ファイル | 優先度 |
|---|--------|------------|--------|
| 11 | `AgeGate.tsx` を実装（sessionStorage連携・18歳未満リダイレクト） | `src/components/AgeGate.tsx` | 🔴 |
| 12 | `CookieConsent.tsx` を実装（localStorage連携・GDPR同意バナー） | `src/components/CookieConsent.tsx` | 🔴 |
| 13 | `ImageUploader.tsx` を実装（ドラッグ&ドロップ・プレビュー・サーバー未送信表示） | `src/components/ImageUploader.tsx` | 🔴 |
| 14 | `CanvasComposer.tsx` を実装（Workerへの処理委譲・プログレスバー） | `src/components/CanvasComposer.tsx` | 🔴 |
| 15 | `ResultCard.tsx` を実装（合成画像表示） | `src/components/ResultCard.tsx` | 🔴 |
| 16 | `ShareButtons.tsx` を実装（X共有・保存・**リンクコピー**・再試行） | `src/components/ShareButtons.tsx` | 🔴 |
| 17 | `AdBanner.tsx` を実装（非同期ロード・3秒タイムアウト・フォールバック） | `src/components/AdBanner.tsx` | 🟡 |

### Phase 4: ページ層

| # | タスク | 対象ファイル | 優先度 |
|---|--------|------------|--------|
| 18 | `app/layout.tsx` にOGP metadata・AgeGate・CookieConsentを配置 | `app/layout.tsx` | 🔴 |
| 19 | `app/page.tsx` トップページ実装（ファーストビュー・ImageUploader・「透視する」ボタン） | `app/page.tsx` | 🔴 |
| 20 | `app/result/page.tsx` 結果ページ実装（CanvasComposer → ResultCard → ShareButtons → AdBanner） | `app/result/page.tsx` | 🔴 |
| 21 | `app/legal/terms/page.tsx` 利用規約ページ実装 | `app/legal/terms/page.tsx` | 🔴 |
| 22 | `app/legal/privacy/page.tsx` プライバシーポリシーページ実装 | `app/legal/privacy/page.tsx` | 🔴 |
| 23 | `app/legal/disclaimer/page.tsx` 免責事項ページ実装 | `app/legal/disclaimer/page.tsx` | 🔴 |

### Phase 5: UI・デザイン

| # | タスク | 対象ファイル | 優先度 |
|---|--------|------------|--------|
| 24 | Tailwind CSSでモバイルファーストのUIスタイリング（全ページ） | 各page.tsx, 各component.tsx | 🟡 |
| 25 | `public/og-default.png` OGP画像作成（1200×630px、サービス名とキャッチコピー） | `public/og-default.png` | 🟡 |
| 26 | ローディング・プログレスバーのアニメーション実装 | `CanvasComposer.tsx` | 🟡 |

### Phase 6: 最終確認・デプロイ

| # | タスク | 対象ファイル | 優先度 |
|---|--------|------------|--------|
| 27 | Cloudflare Pages用 `_headers` ファイル生成（CSP・キャッシュ設定。SSGではこれが唯一の有効なCSP設定場所） | `public/_headers` | 🔴 |
| 28 | `app/sitemap.ts` を実装してsitemap.xmlを自動生成 | `app/sitemap.ts` | 🟡 |
| 29 | `npm run build` でビルドエラーがないことを確認し、`out/` ディレクトリを検証 | - | 🔴 |
| 30 | Lighthouse Core Web Vitals測定（LCP < 2.5s / CLS < 0.1 / INP < 200ms） | - | 🟡 |
| 31 | TrafficJunky審査申請（サービス公開後、利用規約・年齢確認ゲートを確認してから） | - | 🟢 |
| 32 | AdSense審査申請（ベストエフォート。TrafficJunky承認後に申請） | - | 🟢 |

---

## 付録: 環境変数

```env
# .env.local
NEXT_PUBLIC_SERVICE_URL=https://seiheki-tousha.pages.dev
NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-XXXXXXXXXX
NEXT_PUBLIC_ADSENSE_SLOT_RESULT=YYYYYYYYYY
NEXT_PUBLIC_ADSENSE_SLOT_FOOTER=ZZZZZZZZZZ
```

---

設計完了。Codexに渡す準備ができました。
