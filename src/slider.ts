export interface SliderOptions {
  onChange?: (value: number) => void;
  numberInput?: HTMLInputElement | null;
}

export interface SliderHandle {
  sync: () => void;
  destroy: () => void;
}

export function syncSlider(container: HTMLElement, input: HTMLInputElement): number {
  const min = input.min === '' ? 0 : Number(input.min);
  const max = input.max === '' ? 100 : Number(input.max);
  const value = Number(input.value);
  const ratio = max === min ? 0 : (value - min) / (max - min);
  container.style.setProperty('--p', `${String(ratio * 100)}%`);
  container.style.setProperty('--adjust', `${String(1 - 20 * ratio)}px`);
  return value;
}

function parseInRange(raw: string, input: HTMLInputElement): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const n = Number(trimmed);
  const min = input.min === '' ? 0 : Number(input.min);
  const max = input.max === '' ? 100 : Number(input.max);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}

/**
 * Binds an .rm-slider range input and optionally two-way syncs a paired numeric input.
 * Clamps and snaps the paired numeric input on blur/change so both stay synchronized.
 */
export function bindSlider(
  container: HTMLElement,
  optionsOrCallback?: SliderOptions | ((value: number) => void),
): SliderHandle {
  const input = container.querySelector<HTMLInputElement>('input[type="range"]');
  if (!input) {
    throw new Error('rm-slider requires an <input type="range">');
  }

  const opts: SliderOptions =
    typeof optionsOrCallback === 'function'
      ? { onChange: optionsOrCallback }
      : (optionsOrCallback ?? {});
  const num = opts.numberInput ?? null;

  const sync = (): void => {
    const val = syncSlider(container, input);
    if (num && num.value !== String(val)) num.value = String(val);
  };

  const onRangeInput = (): void => {
    const value = syncSlider(container, input);
    if (num) num.value = String(value);
    opts.onChange?.(value);
  };

  const onNumberInput = (): void => {
    if (!num) return;
    const n = parseInRange(num.value, input);
    if (n === null) return;
    input.value = String(n);
    const snapped = syncSlider(container, input);
    opts.onChange?.(snapped);
  };

  const onNumberBlur = (): void => {
    if (!num) return;
    const prev = Number(input.value);
    const min = input.min === '' ? 0 : Number(input.min);
    const max = input.max === '' ? 100 : Number(input.max);
    const raw = num.value.trim();
    const parsed = raw === '' ? prev : Number(raw);
    const clamped = Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : prev;
    input.value = String(clamped);
    const snapped = syncSlider(container, input);
    num.value = String(snapped);
    if (snapped !== prev) opts.onChange?.(snapped);
  };

  input.addEventListener('input', onRangeInput);
  num?.addEventListener('input', onNumberInput);
  num?.addEventListener('blur', onNumberBlur);
  sync();

  return {
    sync,
    destroy: () => {
      input.removeEventListener('input', onRangeInput);
      num?.removeEventListener('input', onNumberInput);
      num?.removeEventListener('blur', onNumberBlur);
    },
  };
}
