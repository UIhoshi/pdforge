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

**OPTK** es una herramienta de PDF local-first que permite fusionar, dividir y manipular páginas. Diseñada para entornos Web, Windows y Linux. Procesa archivos de manera totalmente local.

> [!NOTE]
> **Privacidad Local**: OPTK funciona al 100% de manera local. No transmite ningún dato a servidores remotos, cumpliendo estrictamente con la seguridad de la información.

---

## 🎯 Definición de Producto

| Escenario Objetivo | Solución OPTK |
| :--- | :--- |
| **Privacidad de Datos** | Procesamiento en la red local con Web Workers, Electron y Node.js. |
| **Edición Flexible** | Modo de edición visual que permite rotar, eliminar y reordenar páginas. |
| **Núcleo Multiplataforma** | El mismo código para Web, Windows y Linux (LAN y de escritorio). |
| **Verificación Clara** | Vista previa de origen y vista previa del resultado final separadas para evitar confusiones. |

---

## 🚀 Inicio Rápido

### Opción 1: Versión Web (Sin Instalación)
1. Abra `index.html` en su navegador.
2. Arrastre los archivos PDF.
3. Use las herramientas para combinar, dividir, rotar o eliminar páginas.
4. Haga clic en **Preview** para ver los cambios y luego en **Download**.

### Opción 2: Versión de Escritorio (Windows)
Descargue el paquete desde la pestaña de Releases:
* **Versión Portable**: `offline-pdf-toolkit-win-portable-v1.0.0.zip`
* **Instalador**: `offline-pdf-toolkit-win-installer-v1.0.0.exe`

### Opción 3: Distribución en Linux
* **Servidor LAN**: Inicie el servidor para acceder desde otros dispositivos en `http://<linux-ip>:8787`.
* **Escritorio**: Utilice el cliente para un uso de escritorio local.

---

## 🛠️ Desarrollo y Compilación

Instale las dependencias y construya el proyecto:

```bash
# Instalar dependencias
npm install

# Compilar portable para Windows
npm run build:win:portable

# Compilar instalador para Windows
npm run build:win:installer

# Ejecutar servidor LAN para Linux
npm run serve:linux:lan

# Compilar escritorio para Linux
npm run build:linux:dir
```
