import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const cli = path.join(__dirname, '..', 'bin', 'zinguazed.js');
const testLocalesDir = path.join(__dirname, 'test_locales');

if (!fs.existsSync(testLocalesDir)) {
  fs.mkdirSync(testLocalesDir, { recursive: true });
}

// Write sample base and target locale files
fs.writeFileSync(path.join(testLocalesDir, 'en.json'), JSON.stringify({
  welcome: "Welcome to Zed, {userName}!",
  items_count: "You have %d pending tasks",
  save_button: "Save Changes",
  cancel_button: "Cancel"
}, null, 2));

fs.writeFileSync(path.join(testLocalesDir, 'es.json'), JSON.stringify({
  welcome: "Bienvenido a Zed, {userName}!",
  save_button: "Guardar Cambios"
}, null, 2));

fs.writeFileSync(path.join(testLocalesDir, 'fr.json'), JSON.stringify({
  welcome: "Bienvenue sur Zed, {user_name}!", // broken placeholder intentionally
  items_count: "Vous avez %d tâches en attente",
  save_button: "Enregistrer les modifications",
  cancel_button: "Annuler"
}, null, 2));

console.log('\x1b[36m=== Testing ZinguaZed Localization Engine ===\x1b[0m\n');

let passed = 0;
let total = 0;

function check(cond, msg) {
  total++;
  if (cond) {
    console.log(`  \x1b[32m✔ PASS\x1b[0m: ${msg}`);
    passed++;
  } else {
    console.error(`  \x1b[31m✘ FAIL\x1b[0m: ${msg}`);
  }
}

// 1. Test audit
try {
  const auditOut = execSync(`node "${cli}" audit "${testLocalesDir}"`, { encoding: 'utf8' });
  check(auditOut.includes('ZinguaZed Audit Report'), 'Audit report generated');
  check(auditOut.includes('es.json'), 'Audits es.json');
  check(auditOut.includes('50% Coverage'), 'Identified 50% coverage in es.json');
} catch (e) {
  check(false, `Audit failed: ${e.message}`);
}

// 2. Test sync
try {
  const syncOut = execSync(`node "${cli}" sync "${testLocalesDir}"`, { encoding: 'utf8' });
  check(syncOut.includes('Syncing missing keys'), 'Syncing missing keys');
  check(syncOut.includes('Updated es.json'), 'Updated es.json with missing keys');
} catch (e) {
  check(false, `Sync failed: ${e.message}`);
}

// 3. Test lint
try {
  const lintOut = execSync(`node "${cli}" lint "${testLocalesDir}"`, { encoding: 'utf8' });
  check(lintOut.includes('Placeholder Integrity Linter'), 'Linter ran successfully');
  check(lintOut.includes('Error in fr.json'), 'Caught broken placeholder in fr.json');
} catch (e) {
  check(false, `Lint failed: ${e.message}`);
}

console.log(`\n\x1b[36mResults: ${passed}/${total} tests passed!\x1b[0m\n`);
if (passed === total) {
  console.log('\x1b[32m✨ ZinguaZed verification 100% complete!\x1b[0m');
  process.exit(0);
} else {
  process.exit(1);
}
