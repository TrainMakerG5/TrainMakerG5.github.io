# TravelSashimi / TrainMakerG5

TravelSashimi / TrainMakerG5 のポートフォリオサイトです。作品の目的・担当領域・使用技術を日本語・英語・フランス語の3言語で紹介しています。

## 特徴と技術構成

- **フロントエンド**: React 19 / TypeScript / Vite / CSS Modules
- **ビジュアル・演出**: HTML5 Canvas（シード値によるジェネラティブアート） / GSAP + ScrollTrigger
- **多言語・アクセシビリティ**: 日本語・英語・フランス語対応（未翻訳項目の原文フォールバック付き）、キーボード操作対応、`prefers-reduced-motion` 対応
- **プライバシー保護**: 本名（ローマ字表記）の表示切り替えと、非表示設定時にビルド成果物へ本名が混入していないかを検査するスクリプトを搭載

## セットアップとコマンド

Node.js と npm を使用します。初回は `npm ci` で依存パッケージをインストールしてください。

- `npm run dev` — 開発サーバーを起動します（[content/demo.json](content/demo.json) を使用。停止は `Ctrl+C`）。
- `npm run build` — [content/demo.json](content/demo.json) を用いて動作確認用の `dist/` を生成し、プライバシー検査を実行します。
- `npm run release` — [content/works.json](content/works.json) を用いて公開用の `dist/` を生成し、プライバシー検査を実行します。
- `npm run preview` — 直前のビルド結果をローカルで表示します。
- `npm test` — 動作確認用ビルド、インストール済み Chrome（Playwright）による画面操作・レスポンシブ確認、架空名による公開設定テストを実行します（スクリーンショット等は `.test/` に保存）。

## 作品データの編集

公開用の原稿は [content/works.json](content/works.json)、開発・テスト用の原稿は [content/demo.json](content/demo.json) で管理します（スキーマは共通）。

- **並び順と必須項目**: 先頭（`order: 0`）には必ず `"id": "about"` を配置します。作品を追加する際は要素を1件複製し、重複しない `id`・`order` と整数の `art.seed` を設定します。
- **テキストと翻訳 (`text`, `sourceLang`)**: `text` の `ja`・`en`・`fr` に `title`、`summary`、任意の `subtitle`・`role`・`alt` を記述します。`subtitle` を設定すると、一覧と詳細で自動的にハイフン区切り（例: `SICHI - 展示`）で補足が表示されます。原文の言語は `sourceLang` で指定します（既定は `"ja"`）。
- **技術・期間 (`tech`, `period`)**: `tech` は技術名の配列、`period` は任意の期間文字列です。
- **図案と差し替え画像 (`art`)**: `art.type` には専用図案（`"about"`, `"novellog"`, `"sichi"`）または任意の文字列（共通の幾何学模様）を指定します。画像を表示する場合は `public/` 内に配置して `art.image` に先頭スラッシュなしのパスを指定し、各言語の `alt` に説明を入れます。
- **外部リンク (`links`)**: 定義済みの `labelKey`（`repo`, `github`, `atcoder`, `demo`, `slides`, `sichi`）を指定するか、`label` で各言語の表示名を個別に設定します。

```json
{
    "labelKey": "project",
    "label": {
        "ja": "作品ページ",
        "en": "Project",
        "fr": "Projet"
    },
    "url": "https://example.org/"
}
```

## プロフィールと本名の公開制御

[profile.json](profile.json) で名義（`handles`）、本名の表示設定（`showRealName`）、外部SNSリンク（`social`、`links` と同形式）、研究・展示実績（`events`）を管理します。変更後は開発サーバーの再起動または再ビルドが必要です。

`events` は以下の形式の配列です。発表者欄の本人は `"$self"` を指定し、本名を本文やURLに直接書かないようにします。本名が非表示または未設定の場合、`"$self"` を含む発表者一覧は自動的に省略されます。

```json
{
    "month": "2026-12",
    "name": "イベント名",
    "presenters": ["$self"],
    "url": "https://example.org/"
}
```

ローカル環境で本名を設定する場合は、リポジトリ直下の `profile.local.json`（Git管理外）に `{"realNameRomanized": "Sample Name"}` の形式で記述します。`profile.json` の `showRealName` が `true` かつ名前が設定済みのときのみ About Me に表示されます（公開時に表示した本名は誰でも閲覧可能です）。

## 公開・デプロイ（GitHub Pages）

1. 掲載許可・担当表記・翻訳・外部リンクを確認し、[content/works.json](content/works.json) を最新の状態にします（未作成の場合は `npm run release` が失敗します）。公開する画像のみを `public/` に配置します。
2. GitHub リポジトリの **Settings > Pages** を開き、Build and deployment の Source を **GitHub Actions** に設定します。
3. `master` ブランチへ push（または Actions タブから手動実行）すると、[.github/workflows/deploy.yml](.github/workflows/deploy.yml) が `npm run release` を実行し、`dist/` を GitHub Pages（`*.github.io`）へ自動デプロイします。
   - ユーザーサイト（`<username>.github.io`）でもプロジェクトサイト（`<username>.github.io/<repo>/`）でも、ワークフロー内で `SITE_BASE` が自動設定されます。
   - `profile.json` の `showRealName` が `true` のときだけリポジトリ Secret の `REAL_NAME_ROMANIZED` を参照します。オフ時は Secret にアクセスしないため、原稿・画像・リンク先資料に本名が含まれていないかも個別に点検してください。
4. ローカルで公開用ビルドを確認する場合は `npm run release`（必要に応じて環境変数 `SITE_BASE` を指定）を実行します。ベースパスの既定は相対指定（`./`）です。
