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

**OPTK** é uma utilidade local-first para mesclar, dividir e manipular páginas de PDF no Web, Windows e Linux. Todos os processamentos ocorrem no dispositivo local.

> [!NOTE]
> **Privacidade Garantida**: O processamento é inteiramente local, sem chamadas externas ou APIs remotas, cumprindo normas de segurança.

---

## 🎯 Definição do Produto

| Cenário de Uso | Solução OPTK |
| :--- | :--- |
| **Privacidade Absoluta** | Processamento executado via Web Workers, Electron e Node.js local. |
| **Edição Intuitiva** | Interface para rotacionar, apagar e mudar ordem das páginas de PDFs. |
| **Multiplataforma** | Núcleo idêntico para a versão Web e pacotes de desktop. |
| **Previsão Separada** | Previsão de arquivos originais separada da previsão final de saída. |

---

## 🚀 Início Rápido

### Opção 1: Versão Web
1. Abra o arquivo `index.html`.
2. Adicione os PDFs arrastando para a tela.
3. Edite (mesclar, rotacionar ou excluir).
4. Clique em **Preview** e depois em **Download**.

### Opção 2: Windows
* **Portable**: `offline-pdf-toolkit-win-portable-v1.0.0.zip`
* **Instalador**: `offline-pdf-toolkit-win-installer-v1.0.0.exe`

### Opção 3: Linux
* **LAN Server**: Compartilhe a aplicação na rede local em `http://<linux-ip>:8787`.
* **Desktop Client**: Utilize a versão empacotada de desktop.

---

## 🛠️ Desenvolvimento

```bash
# Instalar dependências
npm install

# Compilar Windows portátil
npm run build:win:portable

# Compilar Windows instalador
npm run build:win:installer

# Executar LAN em Linux
npm run serve:linux:lan

# Compilar para desktop Linux
npm run build:linux:dir
```
