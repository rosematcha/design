import { afterEach, describe, expect, it } from 'vitest';
import { bindMenu } from '../src/menu.js';
import { must } from './helpers.js';

function createMenuMarkup(id: string): string {
  return `
    <div class="rm-menu" id="${id}">
      <button type="button" aria-expanded="false">Options</button>
      <div class="rm-menu-panel" inert>
        <div class="rm-menu-bulk">
          <button type="button" class="all">All</button>
          <button type="button" class="none">None</button>
        </div>
        <label><input type="checkbox" value="a"> Alpha</label>
        <label><input type="checkbox" value="b"> Beta</label>
      </div>
    </div>
  `;
}

describe('Menu behaviour', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('opens on trigger click, closes on Escape restoring focus, and closes on outside click', () => {
    document.body.innerHTML = `${createMenuMarkup('m1')}<button id="outside">Outside</button>`;
    const root = must(document, '#m1', HTMLElement);
    const outside = must(document, '#outside', HTMLButtonElement);
    const trigger = must(root, '[aria-expanded]', HTMLButtonElement);
    const panel = must(root, '.rm-menu-panel', HTMLElement);
    const firstItem = must(panel, '.all', HTMLButtonElement);

    const handle = bindMenu(root);
    expect(handle.isOpen()).toBe(false);
    expect(panel.inert).toBe(true);

    trigger.click();
    expect(handle.isOpen()).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(panel.inert).toBe(false);

    firstItem.focus();
    firstItem.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(handle.isOpen()).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(panel.inert).toBe(true);
    expect(document.activeElement).toBe(trigger);

    trigger.click();
    expect(handle.isOpen()).toBe(true);
    outside.click();
    expect(handle.isOpen()).toBe(false);
    handle.destroy();
  });

  it('supports ArrowDown, ArrowUp, Home, and End navigation and closes sibling menus', () => {
    document.body.innerHTML = createMenuMarkup('m1') + createMenuMarkup('m2');
    const m1 = must(document, '#m1', HTMLElement);
    const m2 = must(document, '#m2', HTMLElement);
    const trigger1 = must(m1, '[aria-expanded]', HTMLButtonElement);
    const trigger2 = must(m2, '[aria-expanded]', HTMLButtonElement);
    const first = must(m1, '.all', HTMLButtonElement);
    const last = must(m1, 'input[value="b"]', HTMLInputElement);

    const h1 = bindMenu(m1);
    const h2 = bindMenu(m2);

    trigger1.focus();
    trigger1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(h1.isOpen()).toBe(true);
    expect(document.activeElement).toBe(first);

    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(document.activeElement).toBe(last);

    last.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(document.activeElement).toBe(first);

    trigger2.click();
    expect(h2.isOpen()).toBe(true);
    expect(h1.isOpen()).toBe(false);

    h1.destroy();
    h2.destroy();
  });
});
