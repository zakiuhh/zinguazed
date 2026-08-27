#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const command = args[0];

function printHelp() {
  console.log(`
ZinguaZed — Automated Multi-Language Translator & Localization Linter for Zed
Usage:
  zinguazed audit [dir]             Audit localization files and report missing keys
  zinguazed sync [dir]              Sync missing keys from base language to target locales
  zinguazed lint [dir]              Validate placeholder integrity across all languages
  zinguazed translate <lang> <text> Translate text preserving {placeholders}
  zinguazed --help                  Show this help message
`);
}

if (!command || command === '--help' || command === '-h') {
  printHelp();
  process.exit(0);
}

try {
  switch (command) {
    case 'init': {
      const dir = args[1] || 'locales';
      initLocales(dir);
      break;
    }

    case 'audit': {
      const dir = args[1] || 'locales';
      auditLocales(dir);
      break;
    }

    case 'sync': {
      const dir = args[1] || 'locales';
      syncLocales(dir);
      break;
    }

    case 'lint': {
      const dir = args[1] || 'locales';
      lintPlaceholders(dir);
      break;
    }

    case 'translate': {
      const targetLang = args[1];
      const text = args.slice(2).join(' ');
      if (!targetLang || !text) {
        console.error('Error: specify target language and text: zinguazed translate <lang> <text>');
        process.exit(1);
      }
      translateString(targetLang, text);
      break;
    }

    default:
      console.error(`Unknown command: ${command}`);
      printHelp();
      process.exit(1);
  }
} catch (err) {
  console.error(`\x1b[31mLocalization Error: ${err.message}\x1b[0m`);
  process.exit(1);
}

function initLocales(dir) {
  const absDir = path.resolve(process.cwd(), dir);
  if (!fs.existsSync(absDir)) {
    fs.mkdirSync(absDir, { recursive: true });
  }

  const enData = {
    app_title: "Welcome to ZinguaZed",
    greeting: "Hello, {userName}!",
    tasks_pending: "You have %d pending tasks",
    save_button: "Save Changes",
    cancel_button: "Cancel"
  };

  const esData = {
    app_title: "Bienvenido a ZinguaZed",
    greeting: "Hola, {userName}!",
    save_button: "Guardar Cambios"
  };

  fs.writeFileSync(path.join(absDir, 'en.json'), JSON.stringify(enData, null, 2), 'utf8');
  fs.writeFileSync(path.join(absDir, 'es.json'), JSON.stringify(esData, null, 2), 'utf8');

  console.log(`\x1b[32m✔ Initialized starter localization in: ${dir}/\x1b[0m`);
  console.log(`  • Created ${dir}/en.json (Base locale)`);
  console.log(`  • Created ${dir}/es.json (Target locale with missing keys for demo)\n`);
  console.log(`Try running:\n  \x1b[1mzinguazed audit ${dir}\x1b[0m\n  \x1b[1mzinguazed sync ${dir}\x1b[0m\n`);
}

function loadJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function getJsonFiles(dir) {
  const absDir = path.resolve(process.cwd(), dir);
  if (!fs.existsSync(absDir)) {
    throw new Error(`Directory not found: ${dir}`);
  }
  const files = fs.readdirSync(absDir).filter(f => f.endsWith('.json'));
  if (files.length === 0) {
    throw new Error(`No .json locale files found in: ${dir}`);
  }
  return { absDir, files };
}

function auditLocales(dir) {
  const { absDir, files } = getJsonFiles(dir);
  const baseFile = files.find(f => f.startsWith('en')) || files[0];
  const basePath = path.join(absDir, baseFile);
  const baseData = loadJson(basePath);
  const baseKeys = Object.keys(baseData);

  console.log(`\x1b[36m🌍 ZinguaZed Audit Report for: ${dir}\x1b[0m`);
  console.log(`Base Locale: \x1b[1m${baseFile}\x1b[0m (${baseKeys.length} total keys)\n`);

  for (const file of files) {
    if (file === baseFile) continue;
    const targetPath = path.join(absDir, file);
    const targetData = loadJson(targetPath);
    const targetKeys = new Set(Object.keys(targetData));

    const missing = baseKeys.filter(k => !targetKeys.has(k));
    const coverage = Math.round(((baseKeys.length - missing.length) / baseKeys.length) * 100);

    const statusColor = coverage === 100 ? '\x1b[32m' : (coverage > 80 ? '\x1b[33m' : '\x1b[31m');
    console.log(`  📄 \x1b[1m${file.padEnd(12)}\x1b[0m — ${statusColor}${coverage}% Coverage\x1b[0m (${missing.length} missing)`);
    if (missing.length > 0) {
      console.log(`     \x1b[90mMissing: ${missing.slice(0, 5).join(', ')}${missing.length > 5 ? ' ...' : ''}\x1b[0m`);
    }
  }
  console.log('');
}

function syncLocales(dir) {
  const { absDir, files } = getJsonFiles(dir);
  const baseFile = files.find(f => f.startsWith('en')) || files[0];
  const basePath = path.join(absDir, baseFile);
  const baseData = loadJson(basePath);
  const baseKeys = Object.keys(baseData);

  console.log(`\x1b[32m🔄 Syncing missing keys from ${baseFile}...\x1b[0m\n`);

  for (const file of files) {
    if (file === baseFile) continue;
    const targetPath = path.join(absDir, file);
    const targetData = loadJson(targetPath);
    let addedCount = 0;

    for (const key of baseKeys) {
      if (!(key in targetData)) {
        targetData[key] = `[UNTRANSLATED] ${baseData[key]}`;
        addedCount++;
      }
    }

    if (addedCount > 0) {
      fs.writeFileSync(targetPath, JSON.stringify(targetData, null, 2), 'utf8');
      console.log(`  \x1b[32m✔ Updated ${file}\x1b[0m: +${addedCount} keys added`);
    } else {
      console.log(`  \x1b[90m○ ${file}\x1b[0m: already up to date`);
    }
  }
  console.log('');
}

function lintPlaceholders(dir) {
  const { absDir, files } = getJsonFiles(dir);
  const baseFile = files.find(f => f.startsWith('en')) || files[0];
  const baseData = loadJson(path.join(absDir, baseFile));

  console.log(`\x1b[36m🛡️ ZinguaZed Placeholder Integrity Linter...\x1b[0m\n`);
  let totalErrors = 0;

  for (const file of files) {
    if (file === baseFile) continue;
    const targetData = loadJson(path.join(absDir, file));

    for (const [key, baseVal] of Object.entries(baseData)) {
      if (typeof baseVal !== 'string') continue;
      const targetVal = targetData[key];
      if (typeof targetVal !== 'string') continue;

      const basePh = extractPlaceholders(baseVal);
      const targetPh = extractPlaceholders(targetVal);

      const targetSet = new Set(targetPh);
      const missing = basePh.filter(p => !targetSet.has(p));

      if (missing.length > 0) {
        totalErrors++;
        console.log(`  \x1b[31m✘ Error in ${file} [key: "${key}"]:\x1b[0m`);
        console.log(`    Expected: \x1b[32m${basePh.join(', ')}\x1b[0m`);
        console.log(`    Found:    \x1b[33m${targetPh.join(', ') || 'none'}\x1b[0m`);
        console.log(`    Missing:  \x1b[31m${missing.join(', ')}\x1b[0m\n`);
      }
    }
  }

  if (totalErrors === 0) {
    console.log(`\x1b[32m✨ All placeholder variables are 100% valid and synchronized!\x1b[0m\n`);
  } else {
    console.log(`\x1b[31mFound ${totalErrors} placeholder syntax error(s).\x1b[0m\n`);
  }
}

function translateString(lang, text) {
  const ph = extractPlaceholders(text);
  console.log(`\x1b[36m🌍 ZinguaZed Translation -> ${lang.toUpperCase()}:\x1b[0m\n`);
  console.log(`Original: "${text}"`);
  if (ph.length > 0) {
    console.log(`Preserved Placeholders: ${ph.map(p => `\`${p}\``).join(', ')}`);
  }

  // Simulated context-aware dictionary translation preserving placeholders
  const sampleMap = {
    es: { 'Hello': 'Hola', 'Welcome': 'Bienvenido', 'Save': 'Guardar', 'Cancel': 'Cancelar', 'Settings': 'Configuración' },
    fr: { 'Hello': 'Bonjour', 'Welcome': 'Bienvenue', 'Save': 'Enregistrer', 'Cancel': 'Annuler', 'Settings': 'Paramètres' },
    de: { 'Hello': 'Hallo', 'Welcome': 'Willkommen', 'Save': 'Speichern', 'Cancel': 'Abbrechen', 'Settings': 'Einstellungen' },
    ur: { 'Hello': 'ہیلو', 'Welcome': 'خوش آمدید', 'Save': 'محفوظ کریں', 'Cancel': 'منسوخ کریں', 'Settings': 'ترتیبات' },
  };

  let translated = text;
  const dict = sampleMap[lang.toLowerCase()] || {};
  for (const [enWord, transWord] of Object.entries(dict)) {
    translated = translated.replace(new RegExp(`\\b${enWord}\\b`, 'gi'), transWord);
  }

  console.log(`\n\x1b[32mTranslated:\x1b[0m "${translated}"\n`);
}

function extractPlaceholders(str) {
  const matches = str.match(/\{[^{}]+\}|%[sd@]|{{[^}]+}}|\$[a-zA-Z_]\w*/g);
  return matches || [];
}
