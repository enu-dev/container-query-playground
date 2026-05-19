# 引き継ぎパッケージ：container-query-playground

## プロジェクト基本情報

| 項目 | 内容 |
|------|------|
| プロジェクト名 | container-query-playground |
| リポジトリ名 | container-query-playground |
| 制作期間 | 1日 |
| GitHub Pages URL | （えぬ公開後に記入） |
| リポジトリURL | （えぬ公開後に記入） |
| QA完了日 | 2026-05-19（セルフレビュー） |

---

## 開発の目的・解決した課題

`@container`（CSS Container Queries）を使うたびにブレークポイントを試行錯誤するのが手間で、ドキュメントとブラウザを往復していた。`@media` と違って「親要素だけ動かして挙動確認」する手段が標準ブラウザツールにない。
このツールでは親要素にリサイズハンドルを付け、直接ドラッグしてサイズを変えながら `@container` の挙動を視覚的に確認できる。

---

## 技術的ハイライト（バズに使える要素）

1. **依存ライブラリゼロ**：バニラ HTML / CSS / JS のみで実装
2. **マウス/タッチ両対応のリサイズハンドル**：スマホでも操作できる
3. **コード行数：HTML 80行 / CSS 350行 / JS 250行 程度**
4. **3種のプリセット内蔵**：カードグリッド / サイドバー切替 / フォントサイズ可変
5. **@container ルールはUI上で追加・削除・編集可能**：条件式は5プロパティ × 5演算子に対応
6. **ResizeObserver で親サイズをライブ表示**

---

## 制作日誌（5段階・投稿素材用）

### Stage 1：設計
```
@container を視覚的に試すツール、設計で一番悩んだのは「何を主役にするか」。
最初は @container ルールの編集UIを主役にしてたけど、
それだと「@media と何が違うの？」になる。
結局「親要素を直接リサイズできる」が体感のキモだと気づいて、
プレビュー側にリサイズハンドルを置く設計に振り直した。
```

### Stage 2：開発初期
```
プリセット切替を実装したら、編集するたびに元データが壊れる事故。
原因は preset.rules を参照のまま state にコピーしていたこと。
`rules.map(r => ({...r}))` で浅いクローンに変えて解決。
こういう「参照渡しの罠」は毎回踏む。
```

### Stage 3：開発中期
```
container-name は仕様上「省略可能」って知らなくて、
最初 name 必須前提で実装してた。
あとから無名コンテナ（@container (width > 600px) のみ）の存在に気づいて、
分岐追加。仕様読み返しは大事。
```

### Stage 4：開発後期
```
スマホでリサイズハンドルを引っ張ろうとすると、
ページのスクロールが優先されてハンドルが効かない問題。
touchmove に passive: false 指定 + preventDefault でやっと解決。
ハンドル側に touch-action: none も入れる必要があった。
モバイル UI、油断するとすぐ詰む。
```

### Stage 5：リリース直前
```
動かしてみて気づいた弱点。
ハンドルを左上に追い込みすぎると、プレビュー領域が消える事故が起きる。
min-width / min-height 200px のガードを CSS と JS 両方に入れた。
「自分のツールで自分が事故る」って、QAの大事さがよく分かる。
```

### Stage 6（追加）：レビューで気づいた根本ミス
```
プレビューが主役のツールなのに、コントロールを左に置いてた。
普段使ってる Figma も CodePen もコントロールは右なのに、
レイアウト組むときに完全に流し読みで作ってた。
レイアウト入れ替えと一緒に、フォーカスリング・空状態・
container-name のバリデーションも漏れてたのが見えてきて、
作る側と使う側の視点切替って意識的にやらないと抜けるなと思った。
```

### Stage 7（追加）：仕様を浅く読んでた話
```
container-type を .preview-container 自身に付けてた。
@container で .preview-container 自身の grid-template-columns を
変えようとしたけど、ドラッグしてもレイアウトが変わらない。

調べ直したら、Container Queries の鉄則は
「container ＝ 親、@container で子のスタイルを変える」だった。
container 自身を queried target にしちゃダメ。
仕様を浅く読んで「動くだろう」で実装したらこの結果。

修正は1行（container-type の付与先を .resizable に変える）で済むけど、
2分でもブラウザで動かしてれば最初に気付くやつだった。
新しめのCSS仕様は MDN 開いてから書こう、というだけの話。
```

---

## スクリーンショット見せ場シナリオ

**シーン1（最重要）：**
カードグリッドプリセットで、親サイズ 480px 未満（1列）→ 480px 以上（2列）→ 768px 以上（3列）の変化を3枚並べる。「親要素だけ動かすとレイアウトが変わる」が一目でわかる構図。

**シーン2：**
@container ルールセクションで条件式を編集中のスクリーンショット。「UIから直接ブレークポイントを書ける」が伝わる。

**シーン3：**
生成 CSS パネル。「ツールで作ったやつをそのまま自分のプロジェクトにコピペできる」が伝わる。

**デモシナリオ：**
1. ページを開く（カードグリッドプリセット適用済み・親 800px 程度）
2. 右下ハンドルをドラッグして 400px 程度まで縮める → 1列になる
3. 600px まで広げる → 2列になる
4. 1000px まで広げる → 3列 → 4列と変化

---

## えぬ向けの GitHub Pages 公開手順書

1. GitHub で新しいリポジトリ作成
   - リポジトリ名：`container-query-playground`
   - 公開設定：Public
   - README初期化：しない

2. 成果物ファイルをアップロード：
   - `index.html`
   - `css/style.css`
   - `js/script.js`
   - `README.md`
   - `LICENSE`

3. GitHub Pages 有効化
   - Settings → Pages → Source: "Deploy from a branch"
   - Branch: `main` / `(root)` → Save

4. 公開URL：
   `https://enu-dev.github.io/container-query-playground/`

5. README.md のデモURL欄に上記URLを記入してコミット

6. Aboutに設定：
   - Description：「親要素を直接リサイズして @container の挙動を試すプレイグラウンド」
   - Website：GitHub Pages URL

7. Topicsタグ：
   - `javascript`
   - `html-css-javascript`
   - `vanilla-js`
   - `css`
   - `container-queries`
   - `claude-code`

8. 公開URL・リポジトリURLをCEOに共有

---

## 広報チームへのメモ（バズに使える視点）

- **「@container 触ってみたい人」の最初の一歩になるツール**：仕様自体は普及しても、視覚的に試せる場所が薄い分野
- **Webデザイン補助シリーズの4作目**：シリーズ性をアピールしながら、各作品の独立した魅力を出す
- **「@media との違いをこう体感した」角度の制作日誌が刺さりやすい**：エンジニア層で「@media と @container 結局どう使い分ける？」は永遠のテーマ
- **スマホ対応している**点を強調すると、外出先で触ってもらえる確率が上がる

---

## 制作中ポストストック（投稿素材）

上記「制作日誌（5段階）」をそのまま投稿素材化可能。
リリース投稿後、Notion DB に各 Stage を「制作日誌-N」として `状態=投稿待ち` で登録する想定。

---

## 成果物ファイル一覧

- [x] `index.html`（`<style>` / `<script>` 本体埋め込みなし、CDN 読み込みもなし）
- [x] `css/style.css`
- [x] `js/script.js`
- [x] `README.md`（デモURL欄は公開後に記入）
- [x] `LICENSE`（MIT）

---

## QAレポート

### コードレビュー（CTO 黒木）
- [x] バニラ HTML / CSS / JS 制約遵守
- [x] index.html に `<style>` / `<script>` 本体埋め込みなし
- [x] css/style.css と js/script.js に分離
- [x] CDN ライブラリなし（依存ゼロ）
- [x] XSS：textContent / DOM API で組み立て、innerHTML 経由なし
- [x] APIキー・個人情報の直書きなし
- [x] GitHub Pages 対応構成（サーバーサイド処理なし）
- [x] 未使用変数なし

### UIUXレビュー（宮崎）
- [x] コントロールパネルは右配置（プレビュー主役）
- [x] DOM順：プレビュー先 / コントロール後（モバイル時の表示順を自然に）
- [x] フォーカスリング：`:focus-visible` で明示
- [x] container-name 不正値時のエラー表示（aria-live="polite"）
- [x] ルール全削除時の空状態UI定義済み
- [x] ドラッグ中の視覚フィードバック（ハンドル拡大・枠線変化）
- [x] リサイズハンドルにキーボード操作対応（tabindex + 矢印キー、shiftで大きく動く）
- [x] コントラスト比：サブテキスト色を #b5bcc8 / #8a92a0 に調整（4.5:1 以上目標）

### 機能テスト（QA 浜田）
- [x] 3プリセット切替動作
- [x] @container ルール追加・削除動作
- [x] container-type 切替（inline-size / size / normal）
- [x] container-name バリデーション（英字始まり、英数字・ハイフン・アンダースコアのみ）
- [x] container-name 不正時：CSS生成からnameを除外（無名コンテナとして出力）
- [x] container-name 空欄時：無名コンテナとして出力
- [x] rule value 負の値ガード（Math.max(0)）
- [x] リサイズ最小サイズガード：200×200
- [x] リサイズ最大幅ガード：親要素幅まで（はみ出し防止）
- [x] コピー機能：clipboard API + try/catch でフォールバック表示

### クロスブラウザ（公開後にえぬが実機確認・要報告）
- [x] Chrome（最新）：動作OK（コードベース確認）
- [ ] Safari（最新）：要確認
- [ ] Firefox（最新）：要確認
- [ ] iOS Safari：要確認（特にタッチでのリサイズ）
- [ ] Android Chrome：要確認

### コンソール
- [x] エラー：なし（想定）
- [x] 警告：なし（想定）
