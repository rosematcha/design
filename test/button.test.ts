import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { bindSwapButton } from '../src/button.js';

const ROOT = resolve(import.meta.dirname, '..');

describe('Silk swap button', () => {
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('keeps both labels in the same grid slot so width and start position never shift', () => {
    vi.useFakeTimers();
    const css = readFileSync(resolve(ROOT, 'src/button.css'), 'utf8');
    expect(css).toMatch(/\.rm-swap\s*\{[^}]*display:\s*inline-grid/);
    expect(css).toMatch(/\.rm-swap\s*>\s*\*\s*\{[^}]*grid-area:\s*1\s*\/\s*1/);
    expect(css).toMatch(/visibility:\s*hidden/);
    expect(css).not.toMatch(/\.rm-swap[^}]*display:\s*none/);

    document.body.innerHTML = `
      <button class="rm-button" id="copy">
        <span class="rm-swap"><span>Copy markdown</span><span aria-hidden="true">Copied</span></span>
        <span class="rm-sr" role="status"></span>
      </button>
    `;
    const button = document.querySelector<HTMLButtonElement>('#copy');
    expect(button).not.toBeNull();
    if (!button) return;

    const firstLabel = button.querySelector('.rm-swap > :first-child');
    const secondLabel = button.querySelector('.rm-swap > :last-child');
    const status = button.querySelector('[role="status"]');

    const handle = bindSwapButton(button, { duration: 1600, doneLabel: 'Copied' });
    handle.trigger();

    expect(button.classList.contains('rm-done')).toBe(true);
    expect(status?.textContent).toBe('Copied');
    // Both label nodes remain mounted and unchanged in text so intrinsic width stays constant.
    expect(firstLabel?.textContent).toBe('Copy markdown');
    expect(secondLabel?.textContent).toBe('Copied');
    expect(button.querySelectorAll('.rm-swap > *')).toHaveLength(2);

    vi.advanceTimersByTime(1600);
    expect(button.classList.contains('rm-done')).toBe(false);
    expect(status?.textContent).toBe('');
    handle.destroy();
  });
});
