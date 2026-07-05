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

**OPTK** est un outil de manipulation de fichiers PDF local-first (fusionner, diviser, éditer) conçu pour le Web, Windows et Linux. Il traite les fichiers entièrement en local.

> [!NOTE]
> **Confidentialité Totale** : OPTK s'exécute localement dans le navigateur ou l'application de bureau. Aucune API ou service cloud n'est requis.

---

## 🎯 Définition du Produit

| Scénario Cible | Solution OPTK |
| :--- | :--- |
| **Confidentialité des données** | Traitement local via Web Workers, Electron et serveur LAN Node.js. |
| **Édition de page flexible** | Permet de faire pivoter, supprimer et réorganiser les pages graphiquement. |
| **Même interface multiplateforme** | Un seul code source pour le Web, Windows et Linux. |
| **Aperçu séparé** | Distingue le document d'origine du résultat final. |

---

## 🚀 Démarrage Rapide

### Option 1 : Version Web
1. Ouvrez `index.html` dans le navigateur.
2. Glissez-déposez vos fichiers PDF.
3. Modifiez (fusionner, supprimer, diviser).
4. Cliquez sur **Preview** puis sur **Download**.

### Option 2 : Windows
Téléchargez les fichiers de déploiement :
* **Version Portable** : `offline-pdf-toolkit-win-portable-v1.0.0.zip`
* **Installeur** : `offline-pdf-toolkit-win-installer-v1.0.0.exe`

### Option 3 : Linux
* **Serveur LAN** : Accédez depuis d'autres PC à l'adresse `http://<linux-ip>:8787`.
* **Version Bureau** : Client léger de bureau à exécuter localement.

---

## 🛠️ Développement et Build

```bash
# Installer dépendances
npm install

# Build portable Windows
npm run build:win:portable

# Build installeur Windows
npm run build:win:installer

# Lancer serveur LAN Linux
npm run serve:linux:lan

# Build bureau Linux
npm run build:linux:dir
```
