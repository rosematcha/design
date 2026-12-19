import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ICON_PATHS, icon, type IconName } from '../src/icons.js';

const ROOT = resolve(import.meta.dirname, '..');

describe('Arc icons', () => {
  it('contains all 48 deduplicated Arc icons', () => {
    const names = Object.keys(ICON_PATHS);
    expect(names).toHaveLength(48);
    expect(names).toContain('check');
    expect(names).toContain('sort');
    expect(names).toContain('calendar');
    expect(names).toContain('remove');
    expect(names).toContain('star');
    expect(names).toContain('sign-out');
  });

  it('renders decorative Arc SVG with 2.325 round stroke by default', () => {
    const markup = icon('check');
    expect(markup).toContain('aria-hidden="true"');
    expect(markup).toContain('viewBox="0 0 24 24"');
    expect(markup).toContain('stroke-width="2.325"');
    expect(markup).toContain('stroke-linecap="round"');
    expect(markup).toContain('stroke-linejoin="round"');
    expect(markup).toContain('fill="none"');
    expect(markup).toContain(`d="${ICON_PATHS.check}"`);
  });

  it('supports active fill, custom class, and accessible label', () => {
    const markup = icon('star', {
      active: true,
      label: 'Rated "favorite" & saved',
      className: 'badge',
    });
    expect(markup).toContain('fill="currentColor"');
    expect(markup).toContain('class="badge"');
    expect(markup).toContain('role="img"');
    expect(markup).toContain('aria-label="Rated &quot;favorite&quot; &amp; saved"');
    expect(markup).not.toContain('aria-hidden');
  });

  it('matches every built individual SVG file to ICON_PATHS', () => {
    for (const [name, d] of Object.entries(ICON_PATHS) as [IconName, string][]) {
      const svg = readFileSync(resolve(ROOT, `dist/icons/${name}.svg`), 'utf8');
      expect(svg).toContain('stroke-width="2.325"');
      expect(svg).toContain(`d="${d}"`);
    }
  });
});
