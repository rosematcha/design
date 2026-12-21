import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { observeThumbnails, showPreview } from '../src/dialog.js';

it('keeps the latest thumbnail when an older image finishes or the new one fails', async () => {
  const frame = document.createElement('div');
  let release = (): void => {};
  const first = new Promise<void>(resolve => { release = resolve; });
  const decode = vi.fn().mockReturnValueOnce(first).mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(undefined);
  const original = window.Image;
  vi.stubGlobal('Image', class extends original {
    override decode = decode;
  });
  try {
    const slow = showPreview(frame, 'a-small', 'a', 'First');
    await showPreview(frame, 'b-small', 'b', 'Second');
    release();
    await slow;
    expect(frame.querySelector('img')?.getAttribute('src')).toBe('b-small');
    await showPreview(frame, 'c-small', 'c', 'Third');
    expect(frame.querySelector('img')?.getAttribute('src')).toBe('c');
  } finally {
    vi.unstubAllGlobals();
  }
});

it('reserves inactive slots and pairs pressed hover colors', () => {
  const css = (name: string): string => readFileSync(new URL('../src/' + name + '.css', import.meta.url), 'utf8');
  expect(css('base')).toMatch(/\.rm-slot\[inert\]\s*\{[^}]*visibility: hidden/);
  expect(css('button')).toMatch(/\[aria-pressed="true"\]:enabled:hover\s*\{[^}]*color: var\(--paper\);[^}]*background: var\(--ink\)/);
});

it('starts only nearby images and disconnects when the grid changes', () => {
  const load = vi.fn();
  const disconnect = vi.fn();
  const near = document.createElement('img');
  const far = document.createElement('img');
  const unobserve = vi.fn();
  let notify = (): void => {};
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: (entries: { target: Element; isIntersecting: boolean }[]) => void) {
      notify = () => { callback([{ target: near, isIntersecting: true }, { target: far, isIntersecting: false }]); };
    }
    observe = vi.fn();
    unobserve = unobserve;
    disconnect = disconnect;
  });
  try {
    const stop = observeThumbnails([near, far], load);
    notify();
    expect(load.mock.calls).toEqual([[near]]);
    expect(unobserve).toHaveBeenCalledWith(near);
    stop();
    expect(disconnect).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
  }
});
