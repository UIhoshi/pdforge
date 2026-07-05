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

**OPTK** ist ein lokales PDF-Tool zum Zusammenführen, Aufteilen und Bearbeiten von PDF-Seiten, entwickelt für Web, Windows und Linux.

> [!NOTE]
> **Datenschutz garantiert**: OPTK verarbeitet PDF-Dateien ausschließlich lokal in der Laufzeitumgebung des Browsers oder Desktops. Keine Cloud-Dienste werden verwendet.

---

## 🎯 Produktdefinition

| Ziel-Szenario | OPTK Lösung |
| :--- | :--- |
| **Datenschutz** | Lokale Verarbeitung mit Web Workers, Electron und Node.js LAN-Verbindungen. |
| **Flexible Bearbeitung** | Rotieren, Löschen und Reorganisieren von Seiten im Editor. |
| **Einheitlicher Code** | Identische Programmlogik für Web- und Desktopanwendungen. |
| **Einfache Validierung** | Trennung zwischen Original-Vorschau und Ergebnis-Vorschau. |

---

## 🚀 Schnellstart

### Option 1: Web-Version
1. Öffnen Sie `index.html` im Webbrowser.
2. PDFs hochladen oder hereinziehen.
3. Bearbeiten (Zusammenführen, Löschen, Teilen).
4. Auf **Preview** klicken und das Ergebnis herunterladen.

### Option 2: Windows
* **Portable Version**: `offline-pdf-toolkit-win-portable-v1.0.0.zip`
* **Installer**: `offline-pdf-toolkit-win-installer-v1.0.0.exe`

### Option 3: Linux
* **LAN Server**: Starten Sie den Server für den Zugriff im Netzwerk unter `http://<linux-ip>:8787`.
* **Desktop-Client**: Desktop-App auf dem lokalen Rechner ausführen.

---

## 🛠️ Entwicklung & Build

```bash
# Abhängigkeiten installieren
npm install

# Windows Portable erstellen
npm run build:win:portable

# Windows Installer erstellen
npm run build:win:installer

# Linux LAN ausführen
npm run serve:linux:lan

# Linux Desktop-App erstellen
npm run build:linux:dir
```
