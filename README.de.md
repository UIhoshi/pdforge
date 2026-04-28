<div align="center">

# Offline PDF Toolkit

**OPTK** — ein offline-orientiertes PDF-Tool für Zusammenführen / Teilen / Vorschau auf Web, Windows und Linux.

**[English](README.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [Español](README.es.md) | [Français](README.fr.md) | Deutsch | [Português](README.pt.md) | [Русский](README.ru.md)**

</div>

<div align="center">

![Runtime](https://img.shields.io/badge/runtime-web%20%7C%20electron%20%7C%20lan-2563eb?style=for-the-badge)
![Privacy](https://img.shields.io/badge/privacy-offline%20%7C%20lan-0f766e?style=for-the-badge)
![PDF](https://img.shields.io/badge/pdf-merge%20%7C%20split%20%7C%20preview-b91c1c?style=for-the-badge)
![Languages](https://img.shields.io/badge/ui-8%20languages-7c3aed?style=for-the-badge)

</div>

## Überblick

Offline PDF Toolkit ist dafür gedacht, typische PDF-Aufgaben lokal zu erledigen, ohne einfache Abläufe in Cloud-Abhängigkeiten, schwere Installationen oder fragile Onlinedienste zu verwandeln.

Der aktuelle öffentliche Stand konzentriert sich auf:

- 100% Offline-Workflows für Web, Windows und Linux-Desktop
- einen separaten Linux-LAN-Modus für Browserzugriff im selben Netzwerk
- flexibel kombinierbare Merge- und Split-Abläufe
- seitenweises Bearbeiten: einzelne Seiten löschen, drehen und neu anordnen
- getrennte Vorschau für Quelldatei und bearbeitetes Ergebnis
- Entsperren verschlüsselter Quelldateien und Öffnungspasswort für Ausgabedateien

## Besondere Stärken

- **Flexible Kombination aus Merge + Split**: nicht nur “alles zusammenführen” oder “nach Bereich trennen”, sondern frei kombinierbare Arbeitsabläufe.
- **Einzelseiten-Löschung**: unnötige Seiten lassen sich präzise einzeln entfernen.
- **Seitenrotation und Neuordnung**: Ausrichtung und Reihenfolge vor dem Export korrigieren.
- **Klare Vorschau-Logik**: nach dem Import sieht man zuerst das Original; Preview zeigt danach das bearbeitete Ergebnis.
- **Linux LAN ist klar als Netzwerkmodus ausgewiesen**: nicht als rein lokales Offline-Einzelpaket.

## Schnellstart

### Web

1. `index.html` öffnen
2. Eine oder mehrere PDFs hinzufügen
3. Nach Bedarf zusammenführen oder teilen
4. In den Bearbeitungsmodus wechseln, um Seiten zu löschen, zu drehen oder neu anzuordnen
5. **Preview** und danach **Download** klicken

### Windows

- `offline-pdf-toolkit-win-portable-v1.0.0.zip`
- `offline-pdf-toolkit-win-installer-v1.0.0.exe`

### Linux

- **LAN**: `http://<linux-ip>:8787` im selben Netzwerk öffnen
- **Lokaler Desktop**: den Desktop-Client direkt auf Linux verwenden

## UI-Sprachen

- 简体中文
- English
- 日本語
- Español
- Français
- Deutsch
- Português
- Русский

## Open Source Components

Diese öffentliche Basis nutzt eine kleine Auswahl etablierter Open-Source-Komponenten.
Siehe [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) für Abhängigkeiten, Upstream-Repositories und Lizenzen.

## Zusammenarbeit

Dieses Projekt wird unter **UIhoshi** veröffentlicht und in einem praxisnahen KI-Kollaborationsworkflow entwickelt.

- **Projektinhaber / Herausgeber**: UIhoshi
- **Verwendete KI-Kollaborationspartner**: Codex, Gemini
