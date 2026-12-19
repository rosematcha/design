import { afterEach, describe, expect, it, vi } from 'vitest';
import { bindFold } from '../src/fold.js';
import { bindExpandableRows, bindTableSort } from '../src/table.js';
import { must } from './helpers.js';

describe('Fold and Compact table behaviours', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('toggles fold aria-expanded state on click', () => {
    document.body.innerHTML = `
      <section class="rm-fold">
        <button type="button" aria-expanded="true">Opens this week<small>3</small></button>
        <div class="rm-fold-body"><div>Content</div></div>
      </section>
    `;
    const fold = must(document, '.rm-fold', HTMLElement);
    const trigger = must(fold, 'button', HTMLButtonElement);
    const onToggle = vi.fn();

    const handle = bindFold(fold, onToggle);
    expect(handle.isOpen()).toBe(true);

    trigger.click();
    expect(handle.isOpen()).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(onToggle).toHaveBeenLastCalledWith(false);

    handle.destroy();
  });

  it('updates aria-sort on header clicks and toggles expandable rows', () => {
    document.body.innerHTML = `
      <table class="rm-table">
        <thead>
          <tr>
            <th><button type="button" id="sort-title">Title</button></th>
            <th><button type="button" id="sort-rating">Rating</button></th>
          </tr>
        </thead>
        <tbody>
          <tr class="rm-item">
            <td><button type="button" id="row-0" aria-expanded="false" aria-controls="detail-0">After Hours</button></td>
            <td>8.7</td>
          </tr>
          <tr class="rm-detail" id="detail-0" hidden><td colspan="2">Detail</td></tr>
        </tbody>
      </table>
    `;
    const table = must(document, 'table', HTMLTableElement);
    const sortTitle = must(table, '#sort-title', HTMLButtonElement);
    const sortRating = must(table, '#sort-rating', HTMLButtonElement);
    const rowBtn = must(table, '#row-0', HTMLButtonElement);
    const detail = must(table, '#detail-0', HTMLTableRowElement);

    const onSort = vi.fn();
    const sortHandle = bindTableSort(table, {
      defaultDirections: ['ascending', 'descending'],
      onSort,
    });
    const expandHandle = bindExpandableRows(table);

    expect(sortTitle.closest('th')?.getAttribute('aria-sort')).toBe('ascending');
    sortTitle.click();
    expect(sortTitle.closest('th')?.getAttribute('aria-sort')).toBe('descending');
    expect(onSort).toHaveBeenLastCalledWith(0, 'descending');

    sortRating.click();
    expect(sortRating.closest('th')?.getAttribute('aria-sort')).toBe('descending');
    expect(sortTitle.closest('th')?.hasAttribute('aria-sort')).toBe(false);

    rowBtn.click();
    expect(rowBtn.getAttribute('aria-expanded')).toBe('true');
    expect(detail.hidden).toBe(false);

    rowBtn.click();
    expect(rowBtn.getAttribute('aria-expanded')).toBe('false');
    expect(detail.hidden).toBe(true);

    sortHandle.destroy();
    expandHandle.destroy();
  });
});
