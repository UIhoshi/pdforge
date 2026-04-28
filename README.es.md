<div align="center">

# Offline PDF Toolkit

**OPTK** — herramienta de fusión / división / vista previa de PDF, priorizando el trabajo offline, para Web, Windows y Linux.

**[English](README.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | Español | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português](README.pt.md) | [Русский](README.ru.md)**

</div>

<div align="center">

![Runtime](https://img.shields.io/badge/runtime-web%20%7C%20electron%20%7C%20lan-2563eb?style=for-the-badge)
![Privacy](https://img.shields.io/badge/privacy-offline%20%7C%20lan-0f766e?style=for-the-badge)
![PDF](https://img.shields.io/badge/pdf-merge%20%7C%20split%20%7C%20preview-b91c1c?style=for-the-badge)
![Languages](https://img.shields.io/badge/ui-8%20languages-7c3aed?style=for-the-badge)

</div>

## Resumen

Offline PDF Toolkit está pensado para resolver tareas PDF comunes de forma local, sin convertir un flujo simple en una dependencia de nube, un instalador pesado o un servicio online frágil.

La base pública actual se centra en:

- flujos 100% offline para Web, Windows y Linux de escritorio
- un modo Linux LAN separado para acceso desde navegadores dentro de la misma red
- composición flexible de fusión y división
- edición por página: eliminación individual, rotación y reordenación
- separación entre vista previa del PDF original y vista previa del resultado editado

## Ventajas clave

- **Fusión + división flexibles**: no solo “fusionar todo” o “dividir por rango”, sino combinarlas libremente en un flujo real.
- **Eliminación página por página**: permite limpiar páginas sobrantes de forma precisa.
- **Rotación y reordenación por página**: corrige orientación y orden final antes de exportar.
- **Flujo claro de vista previa**: primero se ve el documento original; después, la vista previa muestra el resultado editado.
- **Linux LAN se declara como modo de red local**: no se presenta erróneamente como paquete offline puro de una sola máquina.

## Inicio rápido

### Web

1. Abra `index.html`
2. Añada uno o más PDFs
3. Fusione o divida según lo necesario
4. Entre en modo de edición para eliminar, rotar o reordenar páginas
5. Pulse **Preview** y luego **Download**

### Windows

- `offline-pdf-toolkit-win-portable-v1.0.0.zip`
- `offline-pdf-toolkit-win-installer-v1.0.0.exe`

### Linux

- **LAN**: abra `http://<linux-ip>:8787` en la misma red
- **Desktop local**: use el cliente de escritorio en la máquina Linux

## Idiomas de interfaz

- 简体中文
- English
- 日本語
- Español
- Français
- Deutsch
- Português
- Русский

## Open Source Components

Esta línea pública usa un conjunto pequeño de componentes open source ya consolidados.
Consulta [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) para ver dependencias, repositorios de origen y licencias.

## Colaboración

Este proyecto se publica bajo **UIhoshi** y se desarrolla mediante un flujo práctico de colaboración con IA.

- **Propietario / publicador**: UIhoshi
- **Colaboradores de IA usados en el flujo**: Codex, Gemini
