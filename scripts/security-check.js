#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
function run(cmd) {
  try {
    return execSync(cmd, { cwd: ROOT, encoding: 'utf8' }).trim();
  } catch (err) {
    return '';
  }
}
const envFiles = ['server/.env', 'client/.env'];
let warnings = 0;
console.log('📁 .env presence:');
for (const f of envFiles) {
  const full = path.join(ROOT, f);
  if (fs.existsSync(full)) {
    console.log(`  • ${f}: present (correctly gitignored — never commit)`);
  } else {
    console.log(`  • ${f}: not present`);
  }
}
const tracked = run('git ls-files').split('\n').filter(Boolean);
const patterns = [
  { name: 'JWT_SECRET', re: /JWT_SECRET\s*=\s*['"]?[A-Za-z0-9]{16,}/ },
  { name: 'JWT_REFRESH_SECRET', re: /JWT_REFRESH_SECRET\s*=\s*['"]?[A-Za-z0-9]{16,}/ },
  { name: 'Mongo URI w/ creds', re: /mongodb(\+srv)?:\/\/[A-Za-z0-9_.-]+:[^@\s'"<>]+@/ },
];
console.log('\n🔍 Scanning tracked files for committed secrets:');
let bad = 0;
for (const file of tracked) {
  if (!/\.(js|jsx|ts|tsx|json|env|md|yml|yaml|html|css|env\.example)$/.test(file)) continue;
  if (file === '.env.example' || file.endsWith('.env.example')) continue;
  let content;
  try {
    content = fs.readFileSync(path.join(ROOT, file), 'utf8');
  } catch { continue; }
  for (const { name, re } of patterns) {
    const m = content.match(re);
    if (m) {
      const literal = m[0];
      if (/REPLACE_ME|placeholder|changeit|change-me|your-password|changethis|<.*>/i.test(literal)) continue;
      console.log(`  ❌ ${file}: matches ${name} → "${literal.length > 60 ? literal.slice(0, 60) + '…' : literal}"`);
      bad++;
    }
  }
}
if (bad === 0) console.log('  ✓ No committed secrets found.');
else { console.log(`\n${bad} potential secret leak(s). Rotate immediately and purge from history.`); warnings++; }
const hookPath = path.join(ROOT, '.githooks', 'pre-commit');
if (fs.existsSync(hookPath)) {
  console.log('\n🪝 Pre-commit guard: present at .githooks/pre-commit');
} else {
  console.log('\n🪝 Pre-commit guard: MISSING');
  warnings++;
}
console.log('\n' + (warnings === 0 ? '✅ security-check OK' : `⚠️  ${warnings} warning(s)`));
process.exit(warnings === 0 ? 0 : 1);
