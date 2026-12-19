export interface MenuHandle {
  isOpen: () => boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  place: () => void;
  destroy: () => void;
}

const openMenus = new Set<MenuHandle>();
const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), [tabindex="0"]';

export function placeMenu(panel: HTMLElement): void {
  panel.style.marginLeft = '';
  const rect = panel.getBoundingClientRect();
  const margin = 16;
  const overflow = rect.right - (document.documentElement.clientWidth - margin);
  if (overflow > 0) {
    panel.style.marginLeft = `${String(-Math.min(overflow, Math.max(0, rect.left - margin)))}px`;
  }
}

function nextFocusIndex(length: number, index: number, key: string): number {
  if (key === 'Home') return 0;
  if (key === 'End') return length - 1;
  if (key === 'ArrowDown') return index < 0 ? 0 : (index + 1) % length;
  return index < 0 ? length - 1 : (index - 1 + length) % length;
}

function moveMenuFocus(
  panel: HTMLElement,
  current: Element | null,
  key: string,
): void {
  const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
  if (items.length === 0) return;
  const index = current instanceof HTMLElement ? items.indexOf(current) : -1;
  items[nextFocusIndex(items.length, index, key)]?.focus();
}

function findDirectChild<T extends Element>(
  parent: HTMLElement,
  predicate: (el: Element) => el is T,
): T | undefined {
  for (const child of Array.from(parent.children)) {
    if (predicate(child)) return child;
  }
  return undefined;
}

export function bindMenu(root: HTMLElement): MenuHandle {
  const trigger = findDirectChild(
    root,
    (el): el is HTMLButtonElement => el.tagName === 'BUTTON',
  );
  const panel = findDirectChild(
    root,
    (el): el is HTMLElement =>
      el instanceof HTMLElement && el.classList.contains('rm-menu-panel'),
  );
  if (!trigger || !panel) {
    throw new Error('rm-menu requires a direct button trigger and .rm-menu-panel');
  }

  let openState = trigger.getAttribute('aria-expanded') === 'true';
  panel.inert = !openState;

  const setOpen = (next: boolean): void => {
    if (next) {
      for (const other of openMenus) {
        if (other !== handle) other.close();
      }
      openMenus.add(handle);
    } else {
      openMenus.delete(handle);
    }
    openState = next;
    trigger.setAttribute('aria-expanded', String(next));
    panel.inert = !next;
    if (next) placeMenu(panel);
  };

  const handle: MenuHandle = {
    isOpen: () => openState,
    open: () => {
      setOpen(true);
    },
    close: () => {
      setOpen(false);
    },
    toggle: () => {
      setOpen(!openState);
    },
    place: () => {
      placeMenu(panel);
    },
    destroy: () => {
      openMenus.delete(handle);
      trigger.removeEventListener('click', onTriggerClick);
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('focusin', onDocFocusIn);
      root.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    },
  };

  const onTriggerClick = (): void => {
    setOpen(!openState);
  };

  const onDocClick = (event: MouseEvent): void => {
    if (openState && !root.contains(event.target as Node | null)) {
      setOpen(false);
    }
  };

  const onDocFocusIn = (event: FocusEvent): void => {
    if (openState && !root.contains(event.target as Node | null)) {
      setOpen(false);
    }
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && openState) {
      event.preventDefault();
      setOpen(false);
      trigger.focus();
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    if (event.target === trigger && ['Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (!openState) setOpen(true);
    moveMenuFocus(panel, event.target as Element | null, event.key);
  };

  const onResize = (): void => {
    placeMenu(panel);
  };

  trigger.addEventListener('click', onTriggerClick);
  document.addEventListener('click', onDocClick);
  document.addEventListener('focusin', onDocFocusIn);
  root.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onResize);

  return handle;
}
