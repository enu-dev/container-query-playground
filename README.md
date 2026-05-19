# container query プレイグラウンド

親要素のサイズを直接リサイズして、CSS Container Queries（`@container`）の挙動を視覚的に試せるプレイグラウンド。

## デモ

（GitHub Pages 公開後にURLを記入）

## なぜ作ったか

`@container` を使うたびにブレークポイントを決めるのが手間で、毎回ドキュメント往復してた。
ビューポートを動かす `@media` と違って、親要素だけ動かして挙動を確認できるツールが薄かったので作った。

## 機能

- 親要素を右下ハンドルでドラッグリサイズ（マウス / タッチ両対応）
- `container-type` / `container-name` の編集
- `@container` ルールの追加・編集・削除
- 条件式：`width` / `inline-size` / `height` / `block-size` / `aspect-ratio` × `>= > <= < =`
- 子要素ベーススタイルの編集
- 3種のプリセット：カードグリッド / サイドバー切替 / フォントサイズ可変
- 生成 CSS のリアルタイム表示＆コピー

## 使い方

1. プリセットを選ぶ
2. 右下のハンドルをドラッグして親要素のサイズを変える
3. ブレークポイントを跨ぐと子要素のレイアウトが変わる
4. 「@container ルール」セクションで条件・スタイルを調整
5. 「コピー」ボタンで生成 CSS を取得

ブラウザを開けばすぐ動く。ビルド不要。

## ファイル構成

```
container-query-playground/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── README.md
└── LICENSE
```

## ブラウザ対応

- Chrome / Edge（推奨）
- Safari（16以上）
- Firefox（110以上）

Container Queries は 2023年以降の主要ブラウザで対応。

## ライセンス

MIT
