type Cleanup = () => void;

class DisposableStackPolyfill {
  readonly #cleanups: Cleanup[] = [];
  #disposed = false;

  get disposed() {
    return this.#disposed;
  }

  defer(cleanup: Cleanup) {
    if (this.#disposed) {
      throw new ReferenceError("DisposableStack is already disposed");
    }
    this.#cleanups.push(cleanup);
  }

  [Symbol.dispose]() {
    if (this.#disposed) return;
    this.#disposed = true;

    let firstError: unknown;
    while (this.#cleanups.length > 0) {
      const cleanup = this.#cleanups.pop();
      try {
        cleanup?.();
      } catch (error) {
        firstError ??= error;
      }
    }

    if (firstError) throw firstError;
  }
}

const runtime = globalThis as typeof globalThis & {
  DisposableStack?: typeof DisposableStack;
};

if (runtime.DisposableStack == null) {
  runtime.DisposableStack =
    DisposableStackPolyfill as unknown as typeof DisposableStack;
}
