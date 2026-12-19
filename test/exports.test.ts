import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

type ExportTarget = string | { import?: string; types?: string };

interface PackageJson {
  name: string;
  version: string;
  exports: Record<string, ExportTarget>;
}

const ROOT = resolve(import.meta.dirname, '..');
const pkg = JSON.parse(
  readFileSync(resolve(ROOT, 'package.json'), 'utf8'),
) as PackageJson;

function collectTargets(target: ExportTarget): string[] {
  if (typeof target === 'string') return [target];
  return [target.import, target.types].filter(
    (entry): entry is string => typeof entry === 'string',
  );
}

describe('package exports', () => {
  it('uses the package name and initial version without a catch-all barrel', () => {
    expect(pkg.name).toBe('@rosematcha/design');
    expect(pkg.version).toBe('0.0.0');
    expect(pkg.exports['.']).toBeUndefined();
  });

  it('resolves every export in package.json to a built file', () => {
    for (const [subpath, target] of Object.entries(pkg.exports)) {
      const paths = collectTargets(target);
      expect(paths.length, `${subpath} should define at least one file`).toBeGreaterThan(0);
      for (const rel of paths) {
        const full = resolve(ROOT, rel);
        expect(existsSync(full), `${subpath} -> ${rel} must exist`).toBe(true);
      }
    }
  });
});
