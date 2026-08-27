# ZinguaZed — Automated Multi-Language Translator & Localization Linter for Zed

<div align="center">

**Localize your app into 50+ languages, audit missing keys, and lint placeholder syntax in Zed.**

[![Zed Extension](https://img.shields.io/badge/Zed-Extension-blue.svg)](https://zed.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![i18n: 50+ Locales](https://img.shields.io/badge/i18n-50%2B%20Locales-blue.svg)](#supported-formats)

</div>

---

## 🌍 Overview

**ZinguaZed** supercharges internationalization (i18n) and localization (l10n) in the Zed editor. It audits missing keys across translation files, detects broken template placeholders (e.g. `{userName}` vs `{user_name}`), auto-translates strings with context awareness, and synchronizes locale directories.

---

## 📁 Supported Formats

- 🟨 **JSON**: `locales/en.json`, `locales/es.json` (React, Vue, Next.js, i18next)
- 📜 **YAML**: `locales/en.yaml` (Ruby on Rails, Python)
- 🌐 **PO / POT**: `messages.po` (GNU gettext)
- 📱 **ARB**: `app_en.arb` (Flutter localization)
- ☕ **Properties**: `messages_en.properties` (Java / Spring)

---

## 🤖 Zed AI Assistant Slash Commands

In Zed's Assistant Panel (<kbd>Ctrl</kbd> + <kbd>?</kbd> / <kbd>Cmd</kbd> + <kbd>?</kbd>):

| Slash Command | Usage | Description |
|---|---|---|
| `/zingua` or `/zingua-audit` | `/zingua-audit [dir]` | Scans `locales/` directory and generates a coverage report with missing keys. |
| `/zingua-translate` | `/zingua-translate <lang> <text>` | Translates text while preserving template placeholders (`{name}`, `%s`). |
| `/zingua-sync` | `/zingua-sync [dir]` | Syncs missing keys from base language to all target locale files. |
| `/zingua-lint` | `/zingua-lint [dir]` | Lints all translation files for broken or mutated variable syntax. |

---

## 💻 CLI Commands

```bash
# 1. Audit Localization Coverage
zinguazed audit locales/

# 2. Sync Missing Keys to All Target Languages
zinguazed sync locales/

# 3. Lint Template Placeholders & Variables
zinguazed lint locales/

# 4. Context-Aware Translation
zinguazed translate es "Welcome to Zed, {userName}!"
```

---

## 🛡️ Placeholder Syntax Protection

ZinguaZed guarantees that template interpolation tags are never accidentally translated or mutated:

| Base Language (`en.json`) | Broken Target (`fr.json`) | ZinguaZed Linter Flag |
|---|---|---|
| `"Welcome, {userName}"` | `"Bienvenue, {user_name}"` | ❌ **Error: `{userName}` mutated to `{user_name}`** |
| `"You have %d items"` | `"Vous avez %s articles"` | ❌ **Error: `%d` type mismatch (`%s`)** |
| `"Price: {{amount}}"` | `"Prix: {{montant}}"` | ❌ **Error: Template variable translated** |

---

## 🚀 Installation

### 1. Install as a Dev Extension in Zed
1. Open Zed.
2. Open the Command Palette (<kbd>Ctrl+Shift+P</kbd> / <kbd>Cmd+Shift+P</kbd>).
3. Type: `zed: install dev extension`.
4. Select `c:\Users\Zaki\Desktop\DONE\zinguazed`.

### 2. Link CLI Tool Globally
```bash
cd zinguazed
npm link
```

---

## 🧪 Testing

```bash
node tests/test_zinguazed.js
```

---

## 📄 License
MIT License.
