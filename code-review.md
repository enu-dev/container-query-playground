# コードレビュー記録（CTO 黒木）

| 項目 | 内容 |
|------|------|
| 対象 | container-query-playground |
| レビュア | CTO 黒木 透 |
| 実装担当 | FE1 今村（CSS）/ FE2 小山（JS） |
| レビュー日 | 2026-05-19 |
| 判定 | **PASS**（QAに引き継ぎ） |

---

## 評価軸

### 動作
- 全機能が仕様通りに動く想定。コードベース上は問題なし
- リサイズ最小/最大ガード、バリデーション、エラーハンドリング全て実装済み

### 可読性
- 関数責任範囲が明確（applyPreset / renderRules / buildCss / validate / render）
- DOMキャッシュをトップで宣言、再取得なし
- 状態は `state` オブジェクトに集約、副作用が追える

### パフォーマンス
- 入力毎の render() は軽量（CSS文字列生成 + styleEl.textContent 更新のみ）
- ResizeObserver で親サイズをライブ追跡、ポーリングなし
- DOM操作は replaceChildren で差分更新

### セキュリティ
- ✅ XSS：textContent / DOM API（createElement）で組み立て。innerHTML は不使用
- ✅ APIキー・個人情報の直書きなし
- ✅ クリップボード API は try/catch でガード

### 公開安全性
- ✅ サーバーサイド処理なし、GitHub Pages で動く
- ✅ 相対パス（`css/style.css` / `js/script.js`）
- ✅ CDN ライブラリなし、依存ゼロ
- ✅ index.html に `<style>` / `<script>` 本体埋め込みなし

---

## 指摘事項

### 過去レビュー（前回の自己実装版）で出た指摘 → 修正済み

| # | 指摘 | 修正 |
|---|------|------|
| 1 | 未使用変数 `namePart` / `typePart` / `containerValue` | 削除済み |
| 2 | innerHTML テンプレートで rule UI 構築 | DOM API（createElement）に変更済み |
| 3 | container-name のバリデーション無し | NAME_PATTERN + validateContainerName 実装 |
| 4 | rule value の負値ガード無し | Math.max(0, …) で対応 |
| 5 | リサイズの最大幅ガード無し | getMaxWidth() で親要素幅まで制限 |
| 6 | フォーカスリング不在 | `:focus-visible` で明示 |
| 7 | 空状態UI未定義 | empty-rules 要素を追加 |
| 8 | clipboard API のフォールバック未実装 | try/catch + 失敗時表示で対応 |

### 今回の追加レビュー指摘

- なし。設計書の意図通り実装されている

### 推奨（次シリーズ作品で検討）

- CSS変数化：色を `:root` に切り出して管理（このスコープでは変更不要）
- Pointer Events 統一：iOS の互換性が改善すれば mouse/touch 分離を廃止

---

## 判定

**PASS** → QA浜田に引き継ぎ。

---

## 【追加】2026-05-19 夕方 設計レビュー漏れの追加指摘

### 見逃したクリティカルバグ

`container-type` の付与先が `.preview-container` 自身になっており、`@container` ルールが意図通りに発火しなかった。

### 仕様確認の漏れ

CSS Container Queries は「container ＝ 自分自身ではなく親」が原則。子孫のスタイルを変えるための機構であり、container と queried target を同じ要素にしてはいけない。
これを設計レビューで見抜くべきだったが、Container Queries の使い方を浅く理解したまま PASS を出してしまった。

### 修正承認

- `containerSelector` を `.preview-container` → `.resizable` に変更
- ブラウザで実機検証してから本当の PASS とする
- 今後の Container Queries 系の実装では、設計フェーズで「container と queried target が別か」を必ず確認する

### 自戒メモ

- 「動くと思う」と「動くことを確認した」は別
- 仕様を浅く読んで実装しない、特に新しめのCSS仕様は MDN を実装時に開く
- レビューで「全体構成」と「使い方が正しいか」を分けて見る
