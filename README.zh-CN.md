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

**OPTK** 是一款专为 Web、Windows 和 Linux 设计的离线优先 PDF 合并、拆分及页面级编辑工具。所有文档处理完全在本地完成，绝不向远程服务器传输任何数据。

> [!NOTE]
> **隐私至上原则**：OPTK 100% 运行于本地浏览器或桌面壳层中。无外部 API 依赖，无远程数据追踪，确保敏感文档在内网环境下的绝对安全。

---

## 🎯 产品定位

| 目标场景 | OPTK 解决方案 |
| :--- | :--- |
| **绝对的隐私保护** | 采用 Web Workers、Electron 壳层和本地 Node.js 局域网服务，实现全离线文档编排。 |
| **灵活的页面操纵** | 提供直观的页面编辑模式，支持单页的删除、旋转以及拖拽重排。 |
| **多端一致性内核** | 单一前端核心，同时驱动 Web 网页版、Windows 客户端和 Linux 局域网/桌面版。 |
| **清晰的验证双通道** | 导入后显示“源文件预览”，页操作后提供“结果文件预览”，防止验证混淆。 |

---

## 🚀 快速开始

### 方案 1：Web 网页版（免安装）
1. 在浏览器中打开 `index.html`。
2. 拖入一个或多个 PDF 文档。
3. 利用页面工具进行合并、拆分、删除或旋转。
4. 点击 **预览** 验证修改后的效果，确认无误后点击 **下载**。

### 方案 2：Windows 客户端
在仓库 Release 资产中下载安装包：
* **免安装绿色版**：`offline-pdf-toolkit-win-portable-v1.0.0.zip`
* **安装程序**：`offline-pdf-toolkit-win-installer-v1.0.0.exe`

### 方案 3：Linux 部署
支持两种交付方式：
* **LAN 局域网服务器**：运行局域网服务端，在同网络其他设备上访问 `http://<linux-ip>:8787`。
* **本地桌面版**：安装本地桌面打包程序，单机直接运行。

---

## 🧱 架构设计与仓库结构

### 技术栈
* **界面引擎**：轻量化 HTML5, CSS3, 原生 JavaScript。
* **PDF 处理**：运行在 Web Worker 线程中的高能 `pdf-lib` 运行时。
* **壳层封装**：使用 Electron 进行桌面端打包；使用极简 Node.js 驱动 Linux 局域网共享。

### 仓库目录结构

| 目录与文件 | 核心用途 |
| :--- | :--- |
| `index.html` | 网页版及桌面壳层的统一前端主入口 |
| `assets/` | 页面样式、Web Workers 以及运行时依赖库 |
| `tools/electron/` | Electron 启动脚本与桌面端构建配置 |
| `tools/server/` | Node.js 局域网服务端引导代码 |
| `package.json` | 依赖定义与多端打包编译脚本 |

---

## ⚡ 核心功能与特性

* **PDF 合并**：将多个 PDF 按照指定顺序合并为一个新文件。
* **PDF 拆分**：支持指定灵活的页面范围提取和重组。
* **页级细粒度清理**：支持单页的旋转、删除以及鼠标拖拽重组播放顺序。
* **双预览引擎**：源文件展示与生成结果展示分离，确保修改状态一目了然。
* **Linux 局域网共享**：在 Linux 服务器一键部署，为局域网内团队成员提供免安装服务。

---

## 🛠️ 本地开发与打包编译

使用标准脚本安装依赖并编译多端包：

```bash
# 安装依赖
npm install

# 打包 Windows 免安装绿色版
npm run build:win:portable

# 打包 Windows 安装包
npm run build:win:installer

# 启动 Linux 局域网服务端
npm run serve:linux:lan

# 打包 Linux 桌面散包
npm run build:linux:dir
```

> [!WARNING]
> **打包环境提示**：在 Windows 宿主机上直接打包 Linux AppImage 可能会因文件系统权限受限而报错。建议使用 `build:linux:dir` 编译为散包目录进行本地验证。

---

## 🤝 协作开发与归属

本项目由 **UIhoshi** 公开发布，通过 AI 协作工作流进行开发迭代。
* **项目所有人**：UIhoshi
* **协作 AI 伙伴**：Codex, Gemini
* **代码归属规范**：所有代码 commit 记录与发布资产所有权归属 **UIhoshi** 所有；本说明中记录协作背景以便于智能体生命周期跟踪。

---

## 🔗 相关项目

* [`UIhoshi/screenhub-display-management`](https://github.com/UIhoshi/screenhub-display-management)
* [`UIhoshi/EaaSE-ExcelasaSearchEngine`](https://github.com/UIhoshi/EaaSE-ExcelasaSearchEngine)
