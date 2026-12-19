import { afterEach, describe, expect, it, vi } from 'vitest';
import { bindDateRange, bindStepper } from '../src/field.js';
import { must } from './helpers.js';

describe('Context field controls', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('clamps stepper values within min and max and updates aria-disabled', () => {
    document.body.innerHTML = `
      <div class="rm-field rm-stepper">
        <button type="button" data-step="-5" aria-label="Fewer miles">-</button>
        <output></output>
        <button type="button" data-step="5" aria-label="More miles">+</button>
      </div>
    `;
    const root = must(document, '.rm-stepper', HTMLElement);
    const dec = must(root, '[data-step="-5"]', HTMLButtonElement);
    const inc = must(root, '[data-step="5"]', HTMLButtonElement);
    const output = must(root, 'output', HTMLOutputElement);

    const onChange = vi.fn();
    const handle = bindStepper(root, {
      min: 5,
      max: 15,
      step: 5,
      value: 10,
      format: (v) => `${String(v)} mi`,
      onChange,
    });

    expect(output.value).toBe('10 mi');
    expect(dec.getAttribute('aria-disabled')).toBe('false');
    expect(inc.getAttribute('aria-disabled')).toBe('false');

    inc.click();
    expect(handle.getValue()).toBe(15);
    expect(output.value).toBe('15 mi');
    expect(inc.getAttribute('aria-disabled')).toBe('true');

    inc.click();
    expect(handle.getValue()).toBe(15);
    expect(onChange).toHaveBeenCalledTimes(1);

    dec.click();
    dec.click();
    dec.click();
    expect(handle.getValue()).toBe(5);
    expect(dec.getAttribute('aria-disabled')).toBe('true');
    expect(onChange).toHaveBeenCalledTimes(3);

    handle.setValue(999);
    expect(handle.getValue()).toBe(15);
    handle.setValue(-10);
    expect(handle.getValue()).toBe(5);
    handle.destroy();
  });

  it('keeps date range endpoints ordered when changed', () => {
    document.body.innerHTML = `
      <div class="rm-field rm-dates">
        <label class="rm-date"><span></span><input type="date" id="from" value="2026-12-18"></label>
        <span>to</span>
        <label class="rm-date"><span></span><input type="date" id="to" value="2026-12-20"></label>
      </div>
    `;
    const root = must(document, '.rm-dates', HTMLElement);
    const from = must(root, '#from', HTMLInputElement);
    const to = must(root, '#to', HTMLInputElement);

    const onChange = vi.fn();
    const handle = bindDateRange(root, { onChange });

    from.value = '2026-12-22';
    from.dispatchEvent(new Event('change', { bubbles: true }));
    expect(to.value).toBe('2026-12-22');
    expect(onChange).toHaveBeenLastCalledWith({
      from: '2026-12-22',
      to: '2026-12-22',
    });

    handle.destroy();
  });
});
