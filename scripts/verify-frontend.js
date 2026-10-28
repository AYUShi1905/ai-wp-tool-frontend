#!/usr/bin/env node

/**
 * Frontend Verification Script (ESM)
 * Validates:
 * 1. AST syntax parsing for all JS/JSX files in src/
 * 2. Relative import resolution across all source files
 * 3. Programmatic PostCSS & Tailwind CSS compilation
 * 4. Design system color invariants (Cobalt Blue brand, no muddy beige)
 */

import fs from 'node:fs';
import path from 'node:path';
import parser from '@babel/parser';
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';

let totalErrors = 0;

function logPass(msg) {
  console.log(`\x1b[32m✔\x1b[0m ${msg}`);
}

function logFail(msg) {
  console.error(`\x1b[31m✖\x1b[0m ${msg}`);
  totalErrors++;
}

function getAllFiles(dir, exts = ['.js', '.jsx']) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getAllFiles(fullPath, exts));
    } else if (exts.includes(path.extname(file))) {
      results.push(fullPath);
    }
  }
  return results;
}

// 1. AST Syntax & Relative Import Check
function checkJsFiles() {
  console.log('\n--- 1. JavaScript & JSX Syntax & Import Validation ---');
  const srcFiles = getAllFiles('src');
  let checkedCount = 0;

  for (const filePath of srcFiles) {
    const code = fs.readFileSync(filePath, 'utf8');
    let ast;
    try {
      ast = parser.parse(code, {
        sourceType: 'module',
        plugins: ['jsx', 'exportDefaultFrom', 'classProperties']
      });
      checkedCount++;
    } catch (err) {
      logFail(`Syntax error in ${filePath}: ${err.message}`);
      continue;
    }

    // Check relative imports
    const dir = path.dirname(filePath);
    for (const node of ast.program.body) {
      if (node.type === 'ImportDeclaration') {
        const importSrc = node.source.value;
        if (importSrc.startsWith('.')) {
          const resolvedBase = path.resolve(dir, importSrc);
          const candidates = [
            resolvedBase,
            resolvedBase + '.js',
            resolvedBase + '.jsx',
            resolvedBase + '.json',
            resolvedBase + '.css',
            path.join(resolvedBase, 'index.js'),
            path.join(resolvedBase, 'index.jsx')
          ];
          const exists = candidates.some((c) => fs.existsSync(c));
          if (!exists) {
            logFail(`Broken import in ${filePath} -> "${importSrc}"`);
          }
        }
      }
    }
  }

  if (totalErrors === 0) {
    logPass(`All ${checkedCount} JS/JSX files parsed and all relative imports resolved successfully.`);
  }
}

// 2. Tailwind & PostCSS Compilation & Invariants Check
async function checkStyles() {
  console.log('\n--- 2. PostCSS & Tailwind CSS Compilation ---');
  const cssFile = 'src/styles/index.css';
  const configFile = './tailwind.config.js';

  if (!fs.existsSync(cssFile)) {
    logFail(`CSS entry point not found: ${cssFile}`);
    return;
  }

  try {
    const rawCss = fs.readFileSync(cssFile, 'utf8');
    const result = await postcss([tailwindcss(configFile)]).process(rawCss, {
      from: cssFile
    });

    logPass(`Tailwind compiled cleanly (${(result.css.length / 1024).toFixed(1)} KB output).`);

    // Invariant: Verify brand-600 is Cobalt Blue rgb(37 99 235)
    if (!result.css.includes('rgb(37 99 235')) {
      logFail('Design system violation: brand-600 did not compile to Cobalt Blue rgb(37 99 235).');
    } else {
      logPass('Verified: brand-600 compiled to Enterprise Cobalt Blue (rgb(37 99 235)).');
    }
  } catch (err) {
    logFail(`Tailwind compilation failed: ${err.message}`);
  }
}

// 3. Check for Disallowed Color Regressions & Dark Token Invariants
function checkColorInvariants() {
  console.log('\n--- 3. Design Token Invariant Regression Check ---');
  const srcFiles = getAllFiles('src');
  let forbiddenFound = false;

  for (const filePath of srcFiles) {
    const content = fs.readFileSync(filePath, 'utf8');
    if (content.includes('F7F5F0')) {
      logFail(`Forbidden color '#F7F5F0' (muddy parchment beige) found in ${filePath}`);
      forbiddenFound = true;
    }
    // Dark mode consistency checks: flag direct slate dark tokens
    if (content.includes('dark:bg-slate-800') || content.includes('dark:bg-slate-900')) {
      logFail(`Rogue dark slate background found in ${filePath} (use dark:bg-dark-card or dark:bg-dark-surface instead).`);
      forbiddenFound = true;
    }
    if (content.includes('dark:border-slate-700') || content.includes('dark:border-slate-800')) {
      logFail(`Rogue dark slate border found in ${filePath} (use dark:border-dark-border instead).`);
      forbiddenFound = true;
    }
  }

  if (!forbiddenFound) {
    logPass("No rogue beige '#F7F5F0' or inconsistent dark:bg-slate tokens found in src/ files.");
  }
}

async function run() {
  console.log('🚀 Running Frontend Automated Verification...');
  checkJsFiles();
  await checkStyles();
  checkColorInvariants();

  console.log('\n========================================');
  if (totalErrors === 0) {
    console.log('\x1b[32m✔ ALL CHECKS PASSED - Implementation is clean!\x1b[0m');
    console.log('========================================\n');
    process.exit(0);
  } else {
    console.error(`\x1b[31m✖ VERIFICATION FAILED: ${totalErrors} error(s) found.\x1b[0m`);
    console.log('========================================\n');
    process.exit(1);
  }
}

run();
