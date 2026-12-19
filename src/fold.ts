export interface FoldHandle {
  isOpen: () => boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  destroy: () => void;
}

export function bindFold(
  root: HTMLElement,
  onToggle?: (open: boolean) => void,
): FoldHandle {
  const trigger = Array.from(root.children).find(
    (child): child is HTMLButtonElement => child.tagName === 'BUTTON',
  );
  if (!trigger) {
    throw new Error('rm-fold requires a direct button trigger');
  }

  let open = trigger.getAttribute('aria-expanded') !== 'false';

  const setOpen = (next: boolean): void => {
    open = next;
    trigger.setAttribute('aria-expanded', String(open));
    onToggle?.(open);
  };

  const onClick = (): void => {
    setOpen(!open);
  };

  trigger.addEventListener('click', onClick);

  return {
    isOpen: () => open,
    setOpen,
    toggle: () => {
      setOpen(!open);
    },
    destroy: () => {
      trigger.removeEventListener('click', onClick);
    },
  };
}
