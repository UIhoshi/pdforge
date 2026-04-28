<div align="center">

# Offline PDF Toolkit

**OPTK** —— 面向 Web、Windows 与 Linux 的离线优先 PDF 合并 / 拆分 / 预览工具。

**[English](README.md) | 简体中文 | [日本語](README.ja.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português](README.pt.md) | [Русский](README.ru.md)**

</div>

<div align="center">

![Runtime](https://img.shields.io/badge/runtime-web%20%7C%20electron%20%7C%20lan-2563eb?style=for-the-badge)
![Privacy](https://img.shields.io/badge/privacy-offline%20%7C%20lan-0f766e?style=for-the-badge)
![PDF](https://img.shields.io/badge/pdf-merge%20%7C%20split%20%7C%20preview-b91c1c?style=for-the-badge)
![Languages](https://img.shields.io/badge/ui-8%20languages-7c3aed?style=for-the-badge)

</div>

## 产品定位

Offline PDF Toolkit 只做一件事：在本地完成常见 PDF 任务，而不是把简单流程变成云服务、沉重安装依赖或脆弱的在线工作流。

当前公开版本的重点是：

- Web、Windows、Linux 桌面版保持 **100% 离线本地工作流**
- Linux 额外提供 **LAN 局域网访问版本**
- 支持更自由的合并 / 拆分组合流程，适合真实 PDF 清理场景
- 区分“源文件预览”与“编辑结果预览”
- 支持页级编辑模式：单页删除 / 旋转 / 重排
- 支持加密源 PDF 解锁与结果 PDF 打开密码
- Web、Windows、Linux 共用同一套操作页逻辑

## 它解决什么问题？

- **希望 PDF 工作留在本地**：Web 版、Windows 桌面版、Linux 桌面版都按完全离线设计，不依赖远程 API。
- **Linux 需要局域网访问方式**：Linux LAN 版是给同一网络内浏览器访问的服务模式，不是单机离线包。
- **不满足于死板的“只能合并”或“只能拆分”**：工具强调自由组合，合并、拆分、删除、旋转、重排可以串成一次连续流程。
- **不想为了简单任务装臃肿软件**：可以直接打开 Web 版本，也可以使用桌面打包版本。
- **希望预览和编辑逻辑一致**：导入先看源文件，点击预览再看编辑后的结果。
- **加密 PDF 也要纳入本地流程**：已集成源密码解锁和结果打开密码。

## 快速开始

### 方案 1：Web 版

1. 打开 `index.html`
2. 添加一个或多个 PDF
3. 按需合并或拆分
4. 进入编辑模式进行删除 / 旋转 / 重排
5. 点击 **预览** 查看编辑结果，再点击 **下载**

### 方案 2：Windows 桌面版

可使用以下发布资产：

- **散包 / unpacked**：`offline-pdf-toolkit-win-portable-v1.0.0.zip`
- **安装包**：`offline-pdf-toolkit-win-installer-v1.0.0.exe`

### 方案 3：Linux

Linux 提供两种交付方式：

- **LAN 局域网版**：运行 LAN 包后，在同一网络内访问 `http://<linux-ip>:8787`
- **本地桌面版**：在 Linux 本机直接使用桌面客户端

## 一览

| 主题 | 说明 |
|------|------|
| 简写 | `OPTK` |
| 核心方向 | 离线 PDF 处理、合并/拆分、本地预览、桌面 + 局域网交付 |
| Web 基线 | `index.html` + `assets/` |
| Windows 目标 | 散包/unpacked + 安装包 |
| Linux 目标 | LAN Web 端点 + 本地桌面客户端 |
| 界面语言 | 简体中文、English、日本語、Español、Français、Deutsch、Português、Русский |
| 初始语言策略 | Web 优先浏览器语言；桌面端优先系统 / 客户端 locale |

## 核心功能

- 多 PDF 合并
- 按范围拆分 PDF，并支持更灵活的组合使用
- 导入后立即查看源文件预览
- 页操作后查看编辑结果预览
- 编辑模式支持单页删除 / 旋转 / 重排
- 支持解锁加密源 PDF
- 支持给结果 PDF 设置打开密码
- Web 与桌面端共用同一套操作页逻辑
- Linux LAN 明确作为局域网服务模式，而不是“100% 离线单机包”

## 为什么 OPTK 更有优势

- **更自由的合并 + 拆分组合**：不是只有“全部合并”或“固定区间拆分”，而是能把合并、拆分和页清理串成一个实际工作流。
- **支持单页清理**：可以逐页删除不需要的页面，而不是只能做粗粒度的范围删除。
- **页级旋转与重排**：导出前可以先修正方向，再确认最终顺序。
- **先看源文件，再看结果**：导入看原件，预览看编辑结果，逻辑清楚，不混淆。

## 发布资产

- `offline-pdf-toolkit-web-v1.0.0.zip`
- `offline-pdf-toolkit-win-portable-v1.0.0.zip`
- `offline-pdf-toolkit-win-installer-v1.0.0.exe`
- `offline-pdf-toolkit-linux-lan-v1.0.0.zip`
- `offline-pdf-toolkit-linux-desktop-v1.0.0.zip`

## 协作说明

本项目由 **UIhoshi** 公开发布，并通过 AI 协作工作流完成开发。

- **项目所有者 / 发布者**：UIhoshi
- **协作使用的 AI 工程伙伴**：Codex、Gemini

Git 提交作者与公开发布归属统一使用 **UIhoshi**；README 与项目说明中可以保留多智能体协作背景。
