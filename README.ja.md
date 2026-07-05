<!--
MANDATORY LOGIC GATE
Before making changes here, read AGENTS.md and README.md first.
-->

<div align="center">

# Offline PDF Toolkit (OPTK)

**[English](README.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português](README.pt.md) | [Русский](README.ru.md)**

[![Runtime](https://img.shields.io/badge/runtime-web%20%7C%20electron%20%7C%20lan-2563eb?style=flat-square)](https://github.com/UIhoshi/pdforge)
[![Privacy](https://img.shields.io/badge/privacy-offline%20%7C%20lan-0f766e?style=flat-square)](https://github.com/UIhoshi/pdforge)
[![PDF](https://img.shields.io/badge/pdf-merge%20%7C%20split%20%7C%20preview-b91c1c?style=flat-square)](https://github.com/UIhoshi/pdforge)
[![Languages](https://img.shields.io/badge/ui-8%20languages-7c3aed?style=flat-square)](https://github.com/UIhoshi/pdforge)

</div>

**OPTK** は、Web、Windows、Linux 向けのオフライン優先 PDF 結合 / 分割 / プレビュー ツールです。ドキュメント処理は完全にローカルで実行され、リモートサーバーにデータを送信することはありません。

> [!NOTE]
> **プライバシー最優先原則**：OPTK は 100% ブラウザまたはデスクトップのローカル環境で動作します。外部 API 依存やデータ追跡がないため、社内データセキュリティ規約にも適合します。

---

## 🎯 製品定義

| 対象シナリオ | OPTK ソリューション |
| :--- | :--- |
| **完全なデータプライバシー** | Web Worker、Electron、Node.js 局域網配信を用いたローカルドキュメント処理。 |
| **柔軟なページ操作** | 直感的なページ編集画面で、削除、回転、ドラッグによる並べ替えに対応。 |
| **クロスプラットフォーム対応** | 共通のフロントエンドコアで、Web、Windows、Linux（LAN/デスクトップ）に対応。 |
| **明確な検証フロー** | 導入時の「元ファイルプレビュー」と、操作後の「結果ファイルプレビュー」を分離。 |

---

## 🚀 クイックスタート

### 方法 1: Web 版（インストール不要）
1. ブラウザで `index.html` を開きます。
2. 1 つ以上の PDF ドキュメントをドラッグします。
3. ページツールで結合、分割、削除、回転を行います。
4. **Preview** をクリックして結果を確認し、**Download** します。

### 方法 2: Windows デスクトップ版
リリースページからパッケージをダウンロードします：
* **ポータブル版 (Zip)**：`offline-pdf-toolkit-win-portable-v1.0.0.zip`
* **インストーラー (Exe)**：`offline-pdf-toolkit-win-installer-v1.0.0.exe`

### 方法 3: Linux 配信
2 つの配布形態をサポートしています：
* **LAN Web エンドポイント**：同一ネットワーク内の他端末から `http://<linux-ip>:8787` で利用。
* **ローカルデスクトップ版**：ローカルのデスクトップクライアントで直接実行。

---

## 🧱 構造設計とディレクトリ

### 技術スタック
* **UI 構成**：HTML5, CSS3, 原生 JavaScript。
* **PDF 処理**：Web Worker 上で動作する高パフォーマンスな `pdf-lib` ランタイム。
* **パッケージング**：Electron によるデスクトップアプリ化；Node.js による局域網配信。

### ディレクトリ構成

| ファイル / フォルダ | 主な用途 |
| :--- | :--- |
| `index.html` | Web ページ及びデスクトップ用の統一エントリーポイント |
| `assets/` | UI スタイル、Web Worker、ランタイムライブラリ群 |
| `tools/electron/` | Electron 起動スクリプトとデスクトップ構築設定 |
| `tools/server/` | Node.js 局域網サーバー構成ファイル |
| `package.json` | 依存関係の定義と多環境パッケージングビルドコマンド |

---

## ⚡ コア機能

* **PDF 結合**：複数の PDF を指定の順番で 1 つにまとめます。
* **PDF 分割**：任意のページ範囲で切り出しや再構成を行います。
* **ページレベル整理**：ページの削除、回転、順番調整をドラッグで完了。
* **デュアルプレビュー**：編集前と編集後の表示が分かれており、状態確認がスムーズ。
* **LAN 配信**：Linux 上で起動すれば、LAN 内のチームメンバーがブラウザから利用可能。

---

## 🛠️ ローカル開発とビルド

標準コマンドを使用して依存関係を構築し、ビルドします：

```bash
# 依存関係のインストール
npm install

# Windows ポータブル版のビルド
npm run build:win:portable

# Windows インストーラーのビルド
npm run build:win:installer

# Linux LAN サーバーの実行
npm run serve:linux:lan

# Linux デスクトップ版のビルド
npm run build:linux:dir
```

> [!WARNING]
> **パッケージング注意**：Windows 上での Linux AppImage のビルドは権限エラーになる場合があります。確認用には `build:linux:dir` コマンドで作成されるディレクトリ構成を検証してください。

---

## 🤝 コラボレーション

本プロジェクトは **UIhoshi** によって公開され、AI との協調フローで開発されています。
* **プロジェクト所有者**：UIhoshi
* **AI 協力者**：Codex, Gemini
* **帰属ルール**：成果物のライセンス・所有権は **UIhoshi** に帰属します。

---

## 🔗 関連リポジトリ

* [`UIhoshi/screenhub-display-management`](https://github.com/UIhoshi/screenhub-display-management)
* [`UIhoshi/EaaSE-ExcelasaSearchEngine`](https://github.com/UIhoshi/EaaSE-ExcelasaSearchEngine)
