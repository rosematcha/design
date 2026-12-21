export interface SwapButtonOptions {
  duration?: number;
  doneLabel?: string;
  failLabel?: string;
  statusSelector?: string;
}

export interface SwapButtonHandle {
  trigger: () => void;
  fail: (label?: string) => void;
  reset: () => void;
  destroy: () => void;
}

/**
 * Wraps a click handler so aria-disabled="true" or disabled buttons never fire
 * via mouse OR keyboard (Enter / Space).
 */
export function guardDisabled<E extends Event>(
  element: HTMLElement,
  handler: (event: E) => void,
): (event: E) => void {
  return (event: E) => {
    if (
      element.getAttribute('aria-disabled') === 'true' ||
      (element instanceof HTMLButtonElement && element.disabled)
    ) {
      event.preventDefault();
      return;
    }
    handler(event);
  };
}

export function bindSwapButton(
  button: HTMLButtonElement,
  options: SwapButtonOptions = {},
): SwapButtonHandle {
  const duration = options.duration ?? 1600;
  const doneLabel = options.doneLabel ?? 'Done';
  const failLabel = options.failLabel ?? 'Failed';
  const statusSelector = options.statusSelector ?? '[role="status"]';
  let timer: ReturnType<typeof setTimeout> | undefined;

  const setStatus = (text: string): void => {
    const status = button.querySelector(statusSelector);
    if (status) status.textContent = text;
  };

  let savedPrimaryText: string | null = null;
  const primaryLabel = (): HTMLElement | null =>
    button.querySelector<HTMLElement>('.rm-swap > :first-child');

  const reset = (): void => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    const first = primaryLabel();
    if (first && savedPrimaryText !== null) {
      first.textContent = savedPrimaryText;
      savedPrimaryText = null;
    }
    button.classList.remove('rm-done', 'rm-button-failed');
    setStatus('');
  };

  const trigger = (): void => {
    reset();
    button.classList.add('rm-done');
    setStatus(doneLabel);
    timer = setTimeout(reset, duration);
  };

  const fail = (label?: string): void => {
    reset();
    const text = label ?? failLabel;
    const first = primaryLabel();
    if (first) {
      savedPrimaryText = first.textContent;
      first.textContent = text;
    }
    button.classList.add('rm-button-failed');
    setStatus(text);
    timer = setTimeout(reset, duration + 800);
  };

  return { trigger, fail, reset, destroy: reset };
}
