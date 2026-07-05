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

**OPTK** — локальный инструмент для объединения, разделения и постраничного редактирования PDF-документов для Web, Windows и Linux. Все операции выполняются исключительно локально.

> [!NOTE]
> **Конфиденциальность**: Все операции выполняются на вашем устройстве, без отправки файлов в облачные сервисы и сторонних API-запросов.

---

## 🎯 Описание продукта

| Сценарий использования | Решение OPTK |
| :--- | :--- |
| **Локальная обработка** | Обработка документов с помощью Web Workers, Electron и Node.js. |
| **Удобный интерфейс** | Инструменты для удаления страниц, вращения и перетаскивания. |
| **Кроссплатформенность** | Единая кодовая база для работы в браузере, Windows и Linux. |
| **Раздельный просмотр** | Разделение предварительного просмотра оригинала и результата редактирования. |

---

## 🚀 Быстрый старт

### Вариант 1: Web-версия (без установки)
1. Откройте `index.html` в браузере.
2. Перетащите файлы PDF.
3. Отредактируйте и переставьте страницы.
4. Нажмите **Preview** для просмотра и затем **Download**.

### Вариант 2: Версия для Windows
* **Портативная версия**: `offline-pdf-toolkit-win-portable-v1.0.0.zip`
* **Установщик**: `offline-pdf-toolkit-win-installer-v1.0.0.exe`

### Вариант 3: Linux
* **LAN-версия**: Запуск в локальной сети по адресу `http://<linux-ip>:8787`.
* **Десктоп-версия**: Запустите локальное приложение для Linux.

---

## 🛠️ Разработка и сборка

```bash
# Установка зависимостей
npm install

# Сборка портативной версии для Windows
npm run build:win:portable

# Сборка установщика для Windows
npm run build:win:installer

# Запуск LAN-сервера на Linux
npm run serve:linux:lan

# Сборка приложения для Linux
npm run build:linux:dir
```
