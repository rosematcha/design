export interface SwapButtonOptions {
  duration?: number;
  doneLabel?: string;
  statusSelector?: string;
}

export interface SwapButtonHandle {
  trigger: () => void;
  reset: () => void;
  destroy: () => void;
}

export function bindSwapButton(
  button: HTMLButtonElement,
  options: SwapButtonOptions = {},
): SwapButtonHandle {
  const duration = options.duration ?? 1600;
  const doneLabel = options.doneLabel ?? 'Done';
  const statusSelector = options.statusSelector ?? '[role="status"]';
  let timer: ReturnType<typeof setTimeout> | undefined;

  const setStatus = (text: string): void => {
    const status = button.querySelector(statusSelector);
    if (status) status.textContent = text;
  };

  const reset = (): void => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    button.classList.remove('rm-done');
    setStatus('');
  };

  const trigger = (): void => {
    if (timer !== undefined) clearTimeout(timer);
    button.classList.add('rm-done');
    setStatus(doneLabel);
    timer = setTimeout(reset, duration);
  };

  return { trigger, reset, destroy: reset };
}
