import { afterEach, describe, expect, it, vi } from 'vitest';
import { bindTabs, bluntSwellPath } from '../src/tabs.js';
import { must } from './helpers.js';

function renderTabs(): {
  tablist: HTMLElement;
  tabs: HTMLButtonElement[];
} {
  document.body.innerHTML = `
    <div class="rm-tabs" role="tablist" aria-label="View">
      <button role="tab" aria-selected="true" tabindex="0"><span>Film</span></button>
      <button role="tab" aria-selected="false" tabindex="-1"><span>Day</span></button>
      <button role="tab" aria-selected="false" tabindex="-1"><span>Venue</span></button>
      <button role="tab" aria-selected="false" tabindex="-1"><span>Markdown</span></button>
    </div>
  `;
  const tablist = must(document, '[role="tablist"]', HTMLElement);
  const tabs = Array.from(tablist.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  for (const tab of tabs) {
    const span = must(tab, 'span', HTMLElement);
    Object.defineProperty(span, 'offsetWidth', { value: 48, configurable: true });
  }
  return { tablist, tabs };
}

function pressKey(target: HTMLElement, key: string): void {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
}

describe('Tabs with Blunt swell underline', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('draws the Blunt swell SVG at the selected word pixel width', () => {
    expect(bluntSwellPath(48)).toBe(
      'M-3 -.9Q24 -2 51 -.9Q52.3 0 51 .9Q24 2 -3 .9Q-4.3 0 -3 -.9Z',
    );
    const { tablist } = renderTabs();
    const handle = bindTabs(tablist);

    const line = must(tablist, 'svg.rm-tab-line', SVGSVGElement);
    expect(line.getAttribute('data-w')).toBe('48');
    expect(line.getAttribute('width')).toBe('64');
    expect(line.getAttribute('viewBox')).toBe('-8 -9 64 16');
    handle.destroy();
  });

  it('updates selection and underline on click', () => {
    const { tablist, tabs } = renderTabs();
    const first = tabs[0] as HTMLButtonElement;
    const second = tabs[1] as HTMLButtonElement;
    const onChange = vi.fn();
    const handle = bindTabs(tablist, { onChange });

    second.click();
    expect(handle.getSelected()).toBe(1);
    expect(first.getAttribute('aria-selected')).toBe('false');
    expect(first.tabIndex).toBe(-1);
    expect(second.getAttribute('aria-selected')).toBe('true');
    expect(second.tabIndex).toBe(0);
    expect(second.querySelector('svg.rm-tab-line')).not.toBeNull();
    expect(first.querySelector('svg.rm-tab-line')).toBeNull();
    expect(onChange).toHaveBeenCalledWith(1, second);

    handle.destroy();
  });

  it('supports ArrowRight, ArrowLeft, Home, and End with wrap-around and focus', () => {
    const { tablist, tabs } = renderTabs();
    const first = tabs[0] as HTMLButtonElement;
    const second = tabs[1] as HTMLButtonElement;
    const last = tabs[3] as HTMLButtonElement;
    const handle = bindTabs(tablist);

    pressKey(first, 'ArrowRight');
    expect(handle.getSelected()).toBe(1);
    expect(document.activeElement).toBe(second);

    pressKey(second, 'End');
    expect(handle.getSelected()).toBe(3);
    expect(document.activeElement).toBe(last);

    pressKey(last, 'ArrowRight');
    expect(handle.getSelected()).toBe(0);
    expect(document.activeElement).toBe(first);

    pressKey(first, 'ArrowLeft');
    expect(handle.getSelected()).toBe(3);

    pressKey(last, 'Home');
    expect(handle.getSelected()).toBe(0);
    expect(document.activeElement).toBe(first);

    handle.destroy();
  });
});
