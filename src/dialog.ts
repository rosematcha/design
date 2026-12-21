const openers = new WeakMap<HTMLDialogElement, HTMLElement | null>();
const bound = new WeakSet<HTMLDialogElement>();

function ensureDialogBindings(dialog: HTMLDialogElement): void {
  if (bound.has(dialog)) return;
  bound.add(dialog);

  let pointerDownOnBackdrop = false;

  dialog.addEventListener('pointerdown', (event: PointerEvent) => {
    pointerDownOnBackdrop = event.target === dialog;
  });

  dialog.addEventListener('click', (event: MouseEvent) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('[data-close]')) {
      closeDialog(dialog);
      return;
    }
    if (target === dialog && (pointerDownOnBackdrop || event.detail === 0)) {
      closeDialog(dialog);
    }
    pointerDownOnBackdrop = false;
  });

  dialog.addEventListener('close', () => {
    const opener = openers.get(dialog);
    openers.delete(dialog);
    if (opener && opener.isConnected && document.activeElement !== opener) {
      opener.focus();
    }
  });
}

/**
 * Opens a modal <dialog> with automatic backdrop-click dismissal, [data-close]
 * button handling, Escape support, and focus return to the opener.
 */
export function openDialog(
  dialog: HTMLDialogElement,
  initialFocus?: HTMLElement | null,
  opener?: HTMLElement | null,
): void {
  ensureDialogBindings(dialog);
  const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  openers.set(dialog, opener ?? active);
  if (!dialog.open) dialog.showModal();
  const focusTarget = initialFocus ?? dialog.querySelector<HTMLElement>('.rm-dialog-close, [data-close]');
  focusTarget?.focus();
}

export function closeDialog(dialog: HTMLDialogElement, returnValue?: string): void {
  if (dialog.open) dialog.close(returnValue);
}

/** Keep the current thumbnail visible until its full image is decoded. */
export async function showPreview(
  frame: HTMLElement,
  thumbnail: string,
  source: string,
  alt: string,
): Promise<void> {
  const small = new Image();
  small.alt = alt;
  small.src = thumbnail;
  frame.replaceChildren(small);
  const full = new Image();
  full.alt = alt;
  full.fetchPriority = 'high';
  full.src = source;
  try {
    await full.decode();
  } catch {
    return;
  }
  // Once another selection replaces small, a late response has no parent to update.
  if (small.parentNode === frame) small.replaceWith(full);
}

/** Load nearby thumbnails first. Disconnect when replacing the grid. */
export function observeThumbnails(
  images: Iterable<HTMLImageElement>,
  load: (image: HTMLImageElement) => void,
): () => void {
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !(target instanceof HTMLImageElement)) continue;
      observer.unobserve(target);
      load(target);
    }
  }, { rootMargin: '140px' });
  for (const image of images) observer.observe(image);
  return () => { observer.disconnect(); };
}
