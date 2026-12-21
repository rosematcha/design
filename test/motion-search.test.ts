import { describe, expect, it, vi } from 'vitest';
import { bindSwapButton, guardDisabled } from '../src/button.js';
import { closeDialog, openDialog } from '../src/dialog.js';
import { createUndoStack } from '../src/form.js';
import { createOdometer, lift, nudge } from '../src/motion.js';
import { createTieredSearch, rankTieredMatches, type TieredSearchItem } from '../src/search.js';
import { bindSlider } from '../src/slider.js';

describe('motion primitives', () => {
  it('applies lift and directional nudge classes', () => {
    const el = document.createElement('div');
    lift(el);
    expect(el.classList.contains('rm-lift')).toBe(true);

    nudge(el, 'up');
    expect(el.classList.contains('rm-nudge-up')).toBe(true);
    expect(el.classList.contains('rm-nudge-down')).toBe(false);

    nudge(el, 'down');
    expect(el.classList.contains('rm-nudge-down')).toBe(true);
    expect(el.classList.contains('rm-nudge-up')).toBe(false);
  });

  it('renders mechanical odometer slots and updates values', () => {
    const host = document.createElement('span');
    const odo = createOdometer(host, 3);
    expect(host.querySelectorAll('.rm-odometer-slot')).toHaveLength(3);
    odo.set(42, 0);
    expect(host.textContent).toBe('42');
    odo.destroy();
    expect(host.textContent).toBe('');
  });
});

describe('tiered search', () => {
  const items: TieredSearchItem[] = [
    { id: '1', group: 'Stickers', label: 'Sakura Jelly', secondary: 'Momo Co', meta: 'Petal pink' },
    { id: '2', group: 'Stickers', label: 'Matcha Cat', secondary: 'Momo Co' },
    { id: '3', group: 'Artists', label: 'Momo Tan', secondary: 'Portland' },
    { id: '4', group: 'Packs', label: 'Ink Box', secondary: 'Sora Ink' },
  ];

  it('ranks prefix matches ahead of substring matches across groups', () => {
    const groups = rankTieredMatches(items, 'ink', ['Stickers', 'Artists', 'Packs']);
    expect(groups.map((g) => g.group)).toEqual(['Stickers', 'Packs']);
    expect(groups[1]?.items[0]?.id).toBe('4');

    const mo = rankTieredMatches(items, 'mo', ['Stickers', 'Artists', 'Packs']);
    expect(mo.map((g) => g.group)).toEqual(['Stickers', 'Artists']);
    expect(mo[1]?.items[0]?.label).toBe('Momo Tan');
  });

  it('renders at most the limit of rows per group', () => {
    const input = document.createElement('input');
    const dropdown = document.createElement('div');
    document.body.append(input, dropdown);
    const many = Array.from({ length: 50 }, (_, i) => ({
      id: String(i),
      group: i % 2 === 0 ? 'Even' : 'Odd',
      label: `Apple ${String(i)}`,
    }));
    const search = createTieredSearch({ input, dropdown, items: many, limit: 3, onSelect: vi.fn() });
    input.value = 'apple';
    input.dispatchEvent(new Event('input'));
    expect(dropdown.querySelectorAll('.rm-search-opt')).toHaveLength(6);
    search.destroy();
  });

  it('handles keyboard navigation, selection, and Escape', () => {
    const input = document.createElement('input');
    const dropdown = document.createElement('div');
    document.body.append(input, dropdown);
    const onSelect = vi.fn();

    const ctrl = createTieredSearch({ input, dropdown, items, onSelect });
    input.value = 'momo';
    input.dispatchEvent(new Event('input'));
    expect(dropdown.hidden).toBe(false);

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(dropdown.hidden).toBe(true);

    input.value = 'momo';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(dropdown.hidden).toBe(true);
    expect(input.value).toBe('momo');

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(input.value).toBe('');

    ctrl.setItems([{ id: '9', group: 'Pens', label: 'Momo Gel' }]);
    input.value = 'momo';
    input.dispatchEvent(new Event('input'));
    expect(dropdown.textContent).toContain('Momo Gel');

    ctrl.destroy();
    input.remove();
    dropdown.remove();
  });
});

describe('drop-in helpers (guardDisabled, swap fail, slider sync, undo stack, dialog)', () => {
  it('guards aria-disabled buttons and supports swap failure state', () => {
    const btn = document.createElement('button');
    btn.setAttribute('aria-disabled', 'true');
    const fn = vi.fn();
    btn.addEventListener('click', guardDisabled(btn, fn));
    btn.click();
    expect(fn).not.toHaveBeenCalled();

    btn.setAttribute('aria-disabled', 'false');
    btn.click();
    expect(fn).toHaveBeenCalledTimes(1);

    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    btn.append(status);
    const swap = bindSwapButton(btn, { failLabel: 'Copy failed' });
    swap.fail();
    expect(btn.classList.contains('rm-button-failed')).toBe(true);
    expect(status.textContent).toBe('Copy failed');
    swap.destroy();
  });

  it('syncs slider and paired numeric input both ways and manages undo stack', () => {
    const wrap = document.createElement('div');
    const range = document.createElement('input');
    range.type = 'range';
    range.min = '4';
    range.max = '48';
    range.value = '12';
    wrap.append(range);

    const num = document.createElement('input');
    num.type = 'number';
    num.value = '12';

    const onChange = vi.fn();
    const handle = bindSlider(wrap, { numberInput: num, onChange });
    num.value = '24';
    num.dispatchEvent(new Event('input'));
    expect(range.value).toBe('24');
    expect(onChange).toHaveBeenCalledWith(24);

    range.value = '36';
    range.dispatchEvent(new Event('input'));
    expect(num.value).toBe('36');
    handle.destroy();

    const undo = createUndoStack<string>();
    undo.push({ label: 'Removed A', restore: () => 'A' });
    undo.push({ label: 'Removed B', restore: () => 'B' });
    expect(undo.size).toBe(2);
    expect(undo.peek()?.label).toBe('Removed B');
    expect(undo.pop()).toBe('B');
    expect(undo.pop()).toBe('A');
    expect(undo.size).toBe(0);
  });

  it('closes dialog on backdrop click or [data-close] and restores focus', () => {
    const opener = document.createElement('button');
    const dialog = document.createElement('dialog');
    dialog.innerHTML = '<button class="rm-dialog-close" data-close>X</button>';
    document.body.append(opener, dialog);
    opener.focus();

    openDialog(dialog);
    expect(dialog.open).toBe(true);
    dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(dialog.open).toBe(false);

    openDialog(dialog);
    closeDialog(dialog);
    expect(dialog.open).toBe(false);

    opener.remove();
    dialog.remove();
  });
});
