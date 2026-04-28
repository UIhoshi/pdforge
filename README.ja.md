<div align="center">

# Offline PDF Toolkit

**OPTK** — Web、Windows、Linux 向けのオフライン優先 PDF 結合 / 分割 / プレビュー ツール。

**[English](README.md) | [简体中文](README.zh-CN.md) | 日本語 | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português](README.pt.md) | [Русский](README.ru.md)**

</div>

<div align="center">

![Runtime](https://img.shields.io/badge/runtime-web%20%7C%20electron%20%7C%20lan-2563eb?style=for-the-badge)
![Privacy](https://img.shields.io/badge/privacy-offline%20%7C%20lan-0f766e?style=for-the-badge)
![PDF](https://img.shields.io/badge/pdf-merge%20%7C%20split%20%7C%20preview-b91c1c?style=for-the-badge)
![Languages](https://img.shields.io/badge/ui-8%20languages-7c3aed?style=for-the-badge)

</div>

## 製品概要

Offline PDF Toolkit は、一般的な PDF 作業をローカルで完結させるためのツールです。単純なワークフローをクラウド依存、重いインストール要件、または不安定なオンライン前提に変えないことを目的にしています。

現在の公開版は次の点を中心に構成されています。

- Web、Windows、Linux デスクトップでは **100% オフライン** のローカルワークフロー
- Linux では別途 **LAN 配信用モード** を提供
- 実務向けに、より自由に組み合わせられる結合 / 分割フロー
- 元 PDF のプレビューと編集後結果プレビューを分離
- ページ単位の編集モード（単一ページ削除 / 回転 / 並べ替え）
- Web、Windows、Linux 間で共通の操作ページロジック

## 何を解決するのか

- **PDF 作業をローカルに留めたい**：Web 版、Windows デスクトップ版、Linux デスクトップ版はリモート API に依存しない完全オフライン設計です。
- **Linux で LAN 配信もしたい**：Linux LAN 版は同一ネットワーク内のブラウザ向けサービスモードであり、単体ローカルパッケージとは別です。
- **固定的な「結合だけ」「分割だけ」では足りない**：本ツールは結合、分割、削除、回転、並べ替えを 1 つの流れとして組み合わせられることを重視しています。
- **簡単な作業のために重いソフトを入れたくない**：Web 版を直接開くか、配布済みデスクトップ版を使えます。
- **プレビューと編集の流れを統一したい**：インポート直後は元ファイル、Preview では編集後の結果を確認できます。

## クイックスタート

### 方法 1: Web 版

1. `index.html` を開く
2. 1 つ以上の PDF を追加する
3. 必要に応じて結合または分割する
4. 編集モードで削除 / 回転 / 並べ替えを行う
5. **Preview** で編集結果を確認し、**Download** する

### 方法 2: Windows デスクトップ版

以下のリリース資産を使用します。

- **ポータブル / unpacked**：`offline-pdf-toolkit-win-portable-v1.0.0.zip`
- **インストーラー**：`offline-pdf-toolkit-win-installer-v1.0.0.exe`

### 方法 3: Linux

Linux では 2 つの配布形態があります。

- **LAN Web エンドポイント**：LAN パッケージを起動し、同一ネットワーク内の `http://<linux-ip>:8787` を開く
- **ローカルデスクトップ版**：Linux 本体上でデスクトップクライアントを使う

## 一覧

| 項目 | 内容 |
|------|------|
| 略称 | `OPTK` |
| 中核テーマ | オフライン PDF 処理、結合/分割、ローカルプレビュー、デスクトップ + LAN 配布 |
| Web 基準 | `index.html` + `assets/` |
| Windows ターゲット | portable/unpacked + installer |
| Linux ターゲット | LAN Web エンドポイント + ローカルデスクトップクライアント |
| UI 言語 | 简体中文, English, 日本語, Español, Français, Deutsch, Português, Русский |
| 初期ロケール | Web はブラウザ言語、デスクトップはシステム / クライアント locale を優先 |

## コア機能

- 複数 PDF の結合
- 範囲指定による PDF 分割と柔軟な再構成
- インポート直後の元ファイルプレビュー
- ページ操作後の結果プレビュー
- 編集モードでの単一ページ削除 / 回転 / 並べ替え
- Web とデスクトップで共通の操作ページロジック
- Linux LAN を「同一ネットワーク向け配信モード」として明確化

## OPTK の強み

- **柔軟な結合 + 分割の組み合わせ**：単純な「全部結合」や「固定範囲分割」だけでなく、結合・分割・ページ整理を 1 つの実務フローとして扱えます。
- **単一ページの整理に対応**：不要ページを 1 ページ単位で削除できます。
- **ページ単位の回転と並べ替え**：向き補正と最終順序の調整を出力前に完結できます。
- **元ファイル確認 → 結果確認の流れが明確**：インポート直後は元 PDF、Preview では編集結果を見る設計です。

## リリース資産

- `offline-pdf-toolkit-web-v1.0.0.zip`
- `offline-pdf-toolkit-win-portable-v1.0.0.zip`
- `offline-pdf-toolkit-win-installer-v1.0.0.exe`
- `offline-pdf-toolkit-linux-lan-v1.0.0.zip`
- `offline-pdf-toolkit-linux-desktop-v1.0.0.zip`

## Open Source Components

この公開ベースラインでは、少数の成熟したオープンソース部品を利用しています。
依存名・上流リポジトリ・ライセンスは [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) を参照してください。

## コラボレーション

このプロジェクトは **UIhoshi** 名義で公開され、AI 協調ワークフローを通じて開発されています。

- **プロジェクトオーナー / 公開者**：UIhoshi
- **開発協力に使われた AI エンジニアリング協力者**：Codex、Gemini

Git のコミット作者と公開リリースの帰属は **UIhoshi** に統一し、README やプロジェクト説明ではマルチエージェント協力の背景を明示できます。
