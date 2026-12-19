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

export function bindSlider(
  container: HTMLElement,
  onChange?: (value: number) => void,
): SliderHandle {
  const input = container.querySelector<HTMLInputElement>('input[type="range"]');
  if (!input) {
    throw new Error('rm-slider requires an <input type="range">');
  }

  const sync = (): void => {
    syncSlider(container, input);
  };

  const onInput = (): void => {
    const value = syncSlider(container, input);
    onChange?.(value);
  };

  input.addEventListener('input', onInput);
  sync();

  return {
    sync,
    destroy: () => {
      input.removeEventListener('input', onInput);
    },
  };
}
