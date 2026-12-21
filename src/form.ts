export interface UndoEntry<T = void> {
  label: string;
  restore: () => T;
}

export interface UndoStack<T = void> {
  push(entry: UndoEntry<T>): void;
  pop(): T | undefined;
  peek(): UndoEntry<T> | undefined;
  clear(): void;
  readonly size: number;
}

/**
 * Stacked Undo manager for Remove, Clear, Reset, and Revert flows.
 */
export function createUndoStack<T = void>(limit = 50): UndoStack<T> {
  const stack: UndoEntry<T>[] = [];
  return {
    push(entry: UndoEntry<T>): void {
      stack.push(entry);
      if (stack.length > limit) stack.shift();
    },
    pop(): T | undefined {
      const top = stack.pop();
      return top ? top.restore() : undefined;
    },
    peek(): UndoEntry<T> | undefined {
      return stack[stack.length - 1];
    },
    clear(): void {
      stack.length = 0;
    },
    get size(): number {
      return stack.length;
    },
  };
}
