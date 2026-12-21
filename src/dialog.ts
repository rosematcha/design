export function openDialog(
  dialog: HTMLDialogElement,
  initialFocus?: HTMLElement | null,
): void {
  if (!dialog.open) dialog.showModal();
  initialFocus?.focus();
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
