<div align="center">

# Offline PDF Toolkit

**OPTK** — офлайн-ориентированный инструмент для объединения / разделения / предпросмотра PDF для Web, Windows и Linux.

**[English](README.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português](README.pt.md) | Русский**

</div>

<div align="center">

![Runtime](https://img.shields.io/badge/runtime-web%20%7C%20electron%20%7C%20lan-2563eb?style=for-the-badge)
![Privacy](https://img.shields.io/badge/privacy-offline%20%7C%20lan-0f766e?style=for-the-badge)
![PDF](https://img.shields.io/badge/pdf-merge%20%7C%20split%20%7C%20preview-b91c1c?style=for-the-badge)
![Languages](https://img.shields.io/badge/ui-8%20languages-7c3aed?style=for-the-badge)

</div>

## Обзор

Offline PDF Toolkit создан для локальной работы с типовыми PDF-задачами без превращения простого процесса в зависимость от облака, тяжёлой установки или хрупкого онлайн-сервиса.

Текущая публичная версия делает упор на:

- 100% офлайн-сценарии для Web, Windows и Linux desktop
- отдельный режим Linux LAN для доступа из браузера в одной сети
- гибкую комбинацию объединения и разделения
- постраничное редактирование: удаление отдельных страниц, поворот и переупорядочивание
- разделение предпросмотра исходного документа и результата после редактирования

## Ключевые преимущества

- **Гибкое объединение + разделение**: не только “объединить всё” или “разделить по диапазону”, а свободно комбинируемый рабочий процесс.
- **Удаление по одной странице**: можно точно убирать лишние страницы.
- **Поворот и переупорядочивание страниц**: исправление ориентации и итогового порядка до экспорта.
- **Понятная логика предпросмотра**: после импорта виден исходный PDF; Preview показывает уже отредактированный результат.
- **Linux LAN честно обозначен как сетевой режим**: а не как полностью офлайн-пакет для одной машины.

## Быстрый старт

### Web

1. Откройте `index.html`
2. Добавьте один или несколько PDF
3. Объедините или разделите по необходимости
4. Перейдите в режим редактирования для удаления, поворота или переупорядочивания страниц
5. Нажмите **Preview**, затем **Download**

### Windows

- `offline-pdf-toolkit-win-portable-v1.0.0.zip`
- `offline-pdf-toolkit-win-installer-v1.0.0.exe`

### Linux

- **LAN**: откройте `http://<linux-ip>:8787` из той же сети
- **Локальный desktop**: используйте desktop-клиент на самой Linux-машине

## Языки интерфейса

- 简体中文
- English
- 日本語
- Español
- Français
- Deutsch
- Português
- Русский

## Open Source Components

Эта публичная базовая версия использует небольшой набор зрелых open-source компонентов.
Список зависимостей, исходные репозитории и лицензии см. в [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

## Сотрудничество

Проект публикуется под именем **UIhoshi** и разрабатывается в практическом AI-collaboration workflow.

- **Владелец / издатель проекта**: UIhoshi
- **AI-партнёры, использованные в процессе**: Codex, Gemini
