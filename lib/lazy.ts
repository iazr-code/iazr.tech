/**
 * Loading code on demand without taking the page down.
 *
 * A lazily loaded chunk can fail: a flaky connection, or a tab left open across
 * a new build or deployment, whose chunk names no longer exist on the server
 * (ChunkLoadError). These helpers retry once for the transient case and let the
 * caller show a recovery UI (reload) for the stale case, instead of throwing
 * during render and crashing the whole app.
 */

/** Calls `load`, retrying `retries` times after `delayMs`; rejects with the last error. */
export function importWithRetry<T>(load: () => Promise<T>, retries = 1, delayMs = 700): Promise<T> {
  return load().catch((error: unknown) => {
    if (retries <= 0) throw error;
    return new Promise<T>((resolve, reject) => {
      setTimeout(() => importWithRetry(load, retries - 1, delayMs).then(resolve, reject), delayMs);
    });
  });
}

/** True for the errors a missing or unreachable code chunk produces. */
export function isChunkError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return /ChunkLoadError|Loading (?:CSS )?chunk [\w-]+ failed|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(
    `${error.name} ${error.message}`
  );
}
