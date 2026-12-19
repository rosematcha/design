export function must<T extends Element>(
  parent: ParentNode,
  selector: string,
  ctor: abstract new (...args: never[]) => T,
): T {
  const el = parent.querySelector(selector);
  if (!(el instanceof ctor)) {
    throw new Error(`Missing or mismatched element: ${selector}`);
  }
  return el;
}
