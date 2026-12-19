export interface StepperOptions {
  min: number;
  max: number;
  step?: number;
  value: number;
  format?: (value: number) => string;
  onChange?: (value: number) => void;
}

export interface StepperHandle {
  getValue: () => number;
  setValue: (next: number) => void;
  destroy: () => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function bindStepper(
  root: HTMLElement,
  options: StepperOptions,
): StepperHandle {
  const step = options.step ?? 1;
  const format = options.format ?? ((v: number): string => String(v));
  const buttons = root.querySelectorAll<HTMLButtonElement>('button');
  const dec = buttons[0];
  const inc = buttons[1];
  const output = root.querySelector('output');
  let value = clamp(options.value, options.min, options.max);

  const sync = (): void => {
    if (output) output.value = format(value);
    dec?.setAttribute('aria-disabled', String(value <= options.min));
    inc?.setAttribute('aria-disabled', String(value >= options.max));
  };

  const setValue = (next: number): void => {
    const clamped = clamp(next, options.min, options.max);
    if (clamped === value) {
      sync();
      return;
    }
    value = clamped;
    sync();
    options.onChange?.(value);
  };

  const onClick = (event: MouseEvent): void => {
    const button = (event.target as Element | null)?.closest('button');
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    const rawDelta = button.dataset['step'];
    const delta =
      rawDelta !== undefined
        ? Number(rawDelta)
        : button === dec
          ? -step
          : button === inc
            ? step
            : 0;
    if (delta !== 0) setValue(value + delta);
  };

  root.addEventListener('click', onClick);
  sync();

  return {
    getValue: () => value,
    setValue,
    destroy: () => {
      root.removeEventListener('click', onClick);
    },
  };
}

export interface DateRangeOptions {
  format?: (iso: string) => string;
  onChange?: (range: { from: string; to: string }) => void;
}

export interface DateRangeHandle {
  sync: () => void;
  destroy: () => void;
}

export function bindDateRange(
  root: HTMLElement,
  options: DateRangeOptions = {},
): DateRangeHandle {
  const inputs = root.querySelectorAll<HTMLInputElement>('input[type="date"]');
  const fromInput = inputs[0];
  const toInput = inputs[1];
  const format = options.format ?? ((iso: string): string => iso);

  const syncLabels = (): void => {
    for (const input of inputs) {
      const label = input.previousElementSibling;
      if (label) label.textContent = format(input.value);
    }
  };

  const onClick = (event: MouseEvent): void => {
    const wrap = (event.target as Element | null)?.closest('.rm-date');
    const input = wrap?.querySelector<HTMLInputElement>('input[type="date"]');
    if (!input || typeof input.showPicker !== 'function') return;
    try {
      input.showPicker();
    } catch {
      // showPicker throws if blocked by user-activation checks in some browsers.
    }
  };

  const onChange = (event: Event): void => {
    if (!fromInput || !toInput) return;
    if (fromInput.value && toInput.value && fromInput.value > toInput.value) {
      if (event.target === fromInput) toInput.value = fromInput.value;
      else fromInput.value = toInput.value;
    }
    syncLabels();
    options.onChange?.({ from: fromInput.value, to: toInput.value });
  };

  root.addEventListener('click', onClick);
  root.addEventListener('change', onChange);
  syncLabels();

  return {
    sync: syncLabels,
    destroy: () => {
      root.removeEventListener('click', onClick);
      root.removeEventListener('change', onChange);
    },
  };
}
