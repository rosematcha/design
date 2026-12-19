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
