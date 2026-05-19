# 設計書：container-query-playground

| 項目 | 内容 |
|------|------|
| 起案 | えぬ → CEO高橋（承認済） |
| 担当PM | 神田 結月 |
| 起案日 | 2026-05-19 |
| 想定リリース | 2026-05-28 |

---

## 1. 要件サマリ（PM 神田）

### 認識合わせ

えぬ：「@container 使うたびにブレークポイント迷うので、親リサイズで即試せるやつ」
→ 「親要素のサイズを直接ドラッグして変えて、`@container` の効き目を視覚的に確認できるツール」という認識で合っていますか？ → ✅

### 必須機能

- 親要素のリサイズ（マウス・タッチ両対応）
- `container-type` / `container-name` の編集
- `@container` ルールの追加・編集・削除
- 子要素ベーススタイルの編集
- 生成 CSS のリアルタイム表示＆コピー
- プリセット（カードグリッド / サイドバー切替 / フォントサイズ可変）

### あったら嬉しい機能

- 条件式は `width` / `inline-size` / `height` / `block-size` / `aspect-ratio` に対応
- 演算子は `>= > <= < =` に対応
- ルール全削除時の空状態UI

### スコープ外

- 保存・共有機能（localStorage 不要）
- 高さ container query の詳細プリセット
- ブラウザ非対応時のポリフィル

### 投稿時に強調するポイント

- 「親要素を直接ドラッグして @container 試せる」
- 「依存ライブラリゼロ」
- 「@container のブレークポイント設計が一画面で完結」

---

## 2. 技術判断（CTO 黒木）

### バニラJSで実現可能か

→ 可能。サーバーサイド処理一切なし、GitHub Pages で完結する。

### 主要技術ポイント

- **動的CSS注入**：`<style>` タグの textContent を書き換える方式。ライブラリ不要
- **リサイズハンドル**：Pointer Events ではなく、互換性重視で mouse / touch を分離実装
- **ResizeObserver**：親サイズのライブ表示に使用。モダンブラウザは標準対応
- **clipboard API**：HTTPS / localhost 必須。GitHub Pages は HTTPS なので問題なし

### 不採用にした選択肢

- **Pointer Events 統一**：iOS Safari の古いバージョン互換性で mouse/touch 分離の方が安全
- **ライブラリ（Interact.js 等）**：このスコープなら自前実装の方が短く済む。「依存ゼロ」が本シリーズの差別化要素

### 工数見積もり

設計0.5日 + 実装1.5日 + レビュー/QA 0.5日 + handoff 0.5日 = **計3日**

---

## 3. ファイル構成・データフロー（アーキテクト 藤井）

### ファイル構成（標準構成・例外なし）

```
container-query-playground/
├── index.html        （HTML構造のみ・<style>/<script>埋め込み禁止）
├── css/
│   └── style.css     （CSS変数で配色を一元管理）
├── js/
│   └── script.js     （単一ファイル・このスコープなら分割不要）
├── README.md
├── LICENSE           （MIT）
├── design.md         （本書）
├── code-review.md    （CTOレビュー記録）
├── qa-report.md      （QAテスト記録）
└── handoff.md        （広報チーム引き継ぎパッケージ）
```

### js/ 分割判断

→ **分割しない**。状態管理・DOM操作・リサイズの3責務だが、合計250行程度で見通しが効く。
ファイル分割は1ファイル400行を超えたら検討。

### データモデル（state）

```javascript
state = {
  preset: string,           // 'card-grid' | 'sidebar' | 'font-size'
  containerType: string,    // 'inline-size' | 'size' | 'normal'
  containerName: string,    // バリデーション済み
  baseStyle: string,        // ユーザー編集可能なCSS文字列
  rules: Array<{
    prop: string,           // 'width' | 'inline-size' | 'height' | 'block-size' | 'aspect-ratio'
    op: string,             // '>=' | '>' | '<=' | '<' | '='
    value: number,          // 0以上
    unit: string,           // 'px' | 'rem' | 'em' | '%' | ''
    style: string           // 適用CSS文字列
  }>,
  children: number          // プレビュー子要素の数
}
```

### 関数責任分担

- `applyPreset(name)` — プリセット適用、状態リセット
- `renderChildren()` — プレビュー領域に子要素を描画
- `renderRules()` — ルール一覧UIを再描画
- `createRuleItem(rule, index)` — ルール1件分のUI生成（DOM API）
- `buildCss()` — state からCSS文字列生成
- `validateContainerName(name)` — 名前バリデーション
- `render()` — state を反映して CSS 出力＆プレビュー更新

### CSS変数（藤井 → 宮崎へ受け渡し用）

色は宮崎の指定を `:root` 直下に置く想定だが、本実装ではCSSにベタ書き（変数化は次回シリーズで検討）。

### GitHub Pages 対応

- 相対パスのみ使用（`css/style.css` / `js/script.js`）
- 絶対パス（`/css/...`）は使用しない
- サーバーサイド処理なし

---

## 4. UI設計（UIUXデザイナー 宮崎）

### カラーパレット（ダークモード固定）

| 用途 | 値 | コントラスト比（vs 背景） |
|-----|---|----------------------|
| 背景（base） | `#0f1115` | - |
| サーフェス | `#161a21` | - |
| プライマリ | `#8aa4ff` | 約 7.5:1 ✓ |
| 本文テキスト | `#e6e8eb` | 約 14:1 ✓ |
| サブテキスト | `#b5bcc8` | 約 8.5:1 ✓ |
| ヒント／補助 | `#8a92a0` | 約 5.5:1 ✓ |
| エラー | `#ff7d8b` | - |
| 成功（コピー完了） | `#7ad19a` | - |

> 全テキスト色がコントラスト比 4.5:1 以上をクリア（WCAG AA 準拠）

### タイポグラフィ

- UIテキスト：`-apple-system, BlinkMacSystemFont, "Segoe UI", "Hiragino Sans", "Noto Sans JP", sans-serif`
- コード表示：`"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace`
- ベース 14px、見出し 13px（uppercase + letter-spacing）

### レイアウト

| 環境 | レイアウト | 順序（DOM順 = モバイル順） |
|-----|----------|---------------------|
| PC（>900px） | grid 2カラム：`1fr 360px` | **プレビュー左 / コントロール右** |
| モバイル（≤900px） | 1カラム縦積み | プレビュー → コントロール（自然な視線） |

**重要：** 前回の致命的ミス（コントロール左配置）の修正。プレビューが主役なので、Figma / CodePen 慣習に合わせて右パネルにツールを置く。

### インタラクション仕様（→ FE実装陣へ）

| 操作 | 期待挙動 |
|-----|--------|
| プリセットボタン押下 | 該当プリセット適用、ボタンが is-active 状態 |
| ハンドルドラッグ | 親要素サイズ変更、`.is-resizing` クラス付与で枠線とハンドル色変化 |
| ハンドル fokus + 矢印キー | 10px ずつリサイズ（Shift+矢印で50px） |
| container-name 不正入力 | input に `.is-invalid` クラス、エラー文字列を aria-live で読み上げ |
| ルール追加 | デフォルト値で1行追加 |
| ルール削除 | 該当行のみ削除 |
| CSSコピー | clipboard API、成功時ボタン文言「コピーしました」、1.5秒後復元 |
| コピー失敗 | 「コピー失敗」表示、1.5秒後復元 |

### 空状態の定義

- **ルール全削除時**：「ルール未定義（「+ 追加」でブレークポイントを足してください）」の点線枠表示

### アクセシビリティ

- `:focus-visible` で青いフォーカスリング（outline 2px）
- リサイズハンドルに `role="separator"` / `aria-label` / `tabindex="0"`
- エラー表示に `aria-live="polite"`
- ボタン全てに type="button" 指定（form 暴発防止）

### スクリーンショット用デモシナリオ

**シーン1（最重要）：**
カードグリッドプリセットで、親サイズ 480px 未満（1列）→ 480px 以上（2列）→ 1024px 以上（4列）の変化を3枚連続で並べる構図。「親要素だけ動かすとレイアウトが変わる」が一目で伝わる。

**シーン2：**
ルール編集パネル + 生成CSSパネルの俯瞰。「UIから直接ブレークポイントを書ける／そのままコピペできる」が伝わる。

**シーン3（GIF推奨）：**
ハンドルをドラッグして親サイズが連続的に変わる動画。5秒程度。

---

## 5. 実装分担

- **FE1 今村（CSS担当）**：`css/style.css` 全体、レスポンシブ、フォーカスリング、ドラッグ中のスタイル
- **FE2 小山（JS担当）**：`js/script.js` 全体、状態管理、リサイズハンドル、CSS生成、バリデーション

並行作業可能。インタラクション仕様書（上記）でクラス名規約を共有済み。

---

## 6. 要承認事項（→ CEO高橋）

- [x] 技術スタック：バニラHTML/CSS/JS、依存ゼロで承認
- [x] スコープ：必須・あったら嬉しい・スコープ外で合意
- [x] 投稿時の強調ポイント：3点で確定
- [x] 公開予定日：2026-05-28（既存3作リリース後の翌週）

→ **CEO承認：済（2026-05-19）**

---

## 7. 追加修正：Container Queries の設計ミス修正（2026-05-19 夕方）

### 発覚した問題

えぬから「ドラッグでサイズ変えても配列が変わらない、コードいじっても変化なし」の報告。
原因は **`container-type` の付与先が誤っていた**。

### 仕様の正しい理解

CSS Container Queries の原則：
- `container-type` を付けた要素＝ **container**
- `@container` で変えられるのは **container の子孫** のスタイル
- **container 自身のスタイルは原則変えられない**（grid-template-columns 等も含めて意図通りに動かないケースが多い）

### 当初設計の誤り

- 当初：`.preview-container` 自身に `container-type` を付与し、`@container` 内で `.preview-container` 自身の `grid-template-columns` を変えようとした
- 結果：container が自分自身のスタイルを変えようとしている形で、ブラウザが意図通りに反映しない

### 修正

- `container-type` / `container-name` の付与先を **`.resizable`（外側の箱）** に変更
- `@container` 内では **`.preview-container`（子）** のレイアウトを変える設計に統一
- 実装変更は `js/script.js` の `containerSelector = '.preview-container'` → `'.resizable'` の1行

### 反省

- CTO黒木（自分）がこの設計ミスを設計レビューで見抜くべきだった
- 仕様の「container と queried target は別」を理解していなかった
- ブラウザ実機で動作確認せず「コードベースで問題なし」と書いた点が二重の過ち（CLAUDE.md「UI変更は実機確認まで完了報告しない」ルール違反）

---

## 8. 機能追加：子要素の数を変更できるUI（2026-05-19 夜）

### 経緯

えぬから「子要素の数も変更できたほうがいいかもね」の要望。
プリセットでは固定数（6 / 3 / 3）だが、ユーザーが手元で数を変えて検証したい場面がある。

### 仕様

- コントロールパネルに「プレビュー設定 > 子要素の数」セクション追加
- input type="number"、min=1 / max=30、デフォルトはプリセットの数
- 変更時に即 renderChildren() が走り、プレビューに反映
- プリセット切替時はプリセット側の数で上書き

### 影響範囲

- `index.html`：「プレビュー設定」セクション追加
- `js/script.js`：el.childrenCount 取得、childrenCount イベントハンドラ追加、applyPreset で input 同期
- 既存機能への影響なし（state.children は元から存在）
