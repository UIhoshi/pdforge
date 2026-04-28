<div align="center">

# Offline PDF Toolkit

**OPTK** — ferramenta de mesclagem / divisão / pré-visualização de PDF com foco offline para Web, Windows e Linux.

**[English](README.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | Português | [Русский](README.ru.md)**

</div>

<div align="center">

![Runtime](https://img.shields.io/badge/runtime-web%20%7C%20electron%20%7C%20lan-2563eb?style=for-the-badge)
![Privacy](https://img.shields.io/badge/privacy-offline%20%7C%20lan-0f766e?style=for-the-badge)
![PDF](https://img.shields.io/badge/pdf-merge%20%7C%20split%20%7C%20preview-b91c1c?style=for-the-badge)
![Languages](https://img.shields.io/badge/ui-8%20languages-7c3aed?style=for-the-badge)

</div>

## Visão geral

Offline PDF Toolkit foi criado para resolver tarefas comuns de PDF localmente, sem transformar um fluxo simples em dependência de nuvem, instalação pesada ou serviço online frágil.

O foco atual da versão pública é:

- fluxos 100% offline para Web, Windows e Linux desktop
- um modo Linux LAN separado para acesso via navegador na mesma rede
- composição flexível de mesclagem e divisão
- edição por página: exclusão individual, rotação e reordenação
- separação entre pré-visualização do arquivo original e do resultado editado

## Principais vantagens

- **Mesclagem + divisão flexíveis**: não apenas “mesclar tudo” ou “dividir por faixa”, mas combinar livremente as operações em um fluxo real.
- **Exclusão página por página**: remove páginas indesejadas com precisão.
- **Rotação e reordenação por página**: corrige orientação e sequência final antes da exportação.
- **Fluxo claro de pré-visualização**: ao importar, vê-se primeiro o PDF original; Preview mostra o resultado editado.
- **Linux LAN é tratado como modo de rede local**: não como pacote puramente offline de máquina única.

## Início rápido

### Web

1. Abra `index.html`
2. Adicione um ou mais PDFs
3. Mescle ou divida conforme necessário
4. Entre no modo de edição para excluir, rotacionar ou reordenar páginas
5. Clique em **Preview** e depois em **Download**

### Windows

- `offline-pdf-toolkit-win-portable-v1.0.0.zip`
- `offline-pdf-toolkit-win-installer-v1.0.0.exe`

### Linux

- **LAN**: abra `http://<linux-ip>:8787` na mesma rede
- **Desktop local**: use o cliente desktop na máquina Linux

## Idiomas da interface

- 简体中文
- English
- 日本語
- Español
- Français
- Deutsch
- Português
- Русский

## Open Source Components

Esta base pública usa um conjunto pequeno de componentes open source já consolidados.
Veja [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) para dependências, repositórios de origem e licenças.

## Colaboração

Este projeto é publicado sob **UIhoshi** e desenvolvido por meio de um fluxo prático de colaboração com IA.

- **Proprietário / publicador**: UIhoshi
- **Colaboradores de IA usados no fluxo**: Codex, Gemini
