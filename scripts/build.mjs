import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
} from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, 'dist');
const DEMO_SRC = join(ROOT, 'demo');
const DEMO_DIST = join(DEMO_SRC, 'dist');
const ASSET_EXTENSIONS = new Set(['.css', '.svg', '.woff2', '.txt']);

// Selective asset list for the static film demo (no unused components or fonts).
const DEMO_ASSETS = [
  'tokens.css',
  'base.css',
  'button.css',
  'button.js',
  'field.css',
  'field.js',
  'menu.css',
  'menu.js',
  'checkbox.css',
  'tabs.css',
  'tabs.js',
  'fold.css',
  'fold.js',
  'table.css',
  'warning.css',
  'empty.css',
  'icons.js',
  'fonts/personal.css',
  'fonts/bricolage-grotesque.woff2',
  'fonts/outfit.woff2',
  'fonts/bricolagegrotesque-OFL.txt',
  'fonts/outfit-OFL.txt',
];

function walk(dir) {
  if (!existsSync(dir)) return [];
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...walk(full));
    } else {
      files.push(full);
    }
  }
  return files;
}

function copyAssets(files) {
  for (const file of files) {
    if (!ASSET_EXTENSIONS.has(extname(file))) continue;
    const target = join(DIST, relative(SRC, file));
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(file, target);
  }
}

function runTsc(configFile) {
  const tsc = join(ROOT, 'node_modules', '.bin', 'tsc');
  execFileSync(tsc, ['-p', configFile], {
    cwd: ROOT,
    stdio: 'inherit',
  });
}

function buildDemo() {
  if (!existsSync(join(DEMO_SRC, 'index.html'))) return;
  rmSync(DEMO_DIST, { recursive: true, force: true });
  mkdirSync(DEMO_DIST, { recursive: true });
  runTsc('tsconfig.demo.json');
  copyFileSync(join(DEMO_SRC, 'index.html'), join(DEMO_DIST, 'index.html'));
  copyFileSync(join(DEMO_SRC, 'page.css'), join(DEMO_DIST, 'page.css'));
  for (const asset of DEMO_ASSETS) {
    const target = join(DEMO_DIST, 'assets', asset);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(join(DIST, asset), target);
  }
}

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
const sourceFiles = walk(SRC);
if (sourceFiles.some((file) => file.endsWith('.ts'))) {
  runTsc('tsconfig.build.json');
}
copyAssets(sourceFiles);
buildDemo();
