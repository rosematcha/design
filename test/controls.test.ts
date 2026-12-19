import { afterEach, describe, expect, it, vi } from 'vitest';
import { closeDialog, openDialog } from '../src/dialog.js';
import { bindSlider } from '../src/slider.js';
import { must } from './helpers.js';

describe('Split slider and Quiet dialog', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('syncs --p and --adjust custom properties as the range input moves', () => {
    document.body.innerHTML = `
      <div class="rm-slider">
        <input type="range" min="14" max="26" value="20">
      </div>
    `;
    const container = must(document, '.rm-slider', HTMLElement);
    const input = must(container, 'input', HTMLInputElement);
    const onChange = vi.fn();

    const handle = bindSlider(container, onChange);
    expect(container.style.getPropertyValue('--p')).toBe('50%');
    expect(container.style.getPropertyValue('--adjust')).toBe('-9px');

    input.value = '14';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(container.style.getPropertyValue('--p')).toBe('0%');
    expect(container.style.getPropertyValue('--adjust')).toBe('1px');
    expect(onChange).toHaveBeenCalledWith(14);

    input.value = '26';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(container.style.getPropertyValue('--p')).toBe('100%');
    expect(container.style.getPropertyValue('--adjust')).toBe('-19px');
    handle.destroy();
  });

  it('opens a modal dialog with intentional initial focus and closes cleanly', () => {
    document.body.innerHTML = `
      <dialog class="rm-dialog">
        <input id="entry" type="text">
        <button id="cancel" type="button">Cancel</button>
      </dialog>
    `;
    const dialog = must(document, 'dialog', HTMLDialogElement);
    const entry = must(dialog, '#entry', HTMLInputElement);

    openDialog(dialog, entry);
    expect(dialog.open).toBe(true);
    expect(document.activeElement).toBe(entry);

    closeDialog(dialog, 'cancel');
    expect(dialog.open).toBe(false);
    expect(dialog.returnValue).toBe('cancel');
  });
});
