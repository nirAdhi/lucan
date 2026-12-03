/**
 * Read from the database, or serve a committed fallback when it cannot be reached.
 *
 * A failed connection takes about four seconds to give up, and these reads sit on most
 * pages, so after a failure the fallback is served straight away and the database is tried
 * again once a minute. State lives on globalThis because in dev each route gets its own
 * copy of a module. Same approach as content/settings.ts and content/team.ts.
 */
const RETRY_AFTER_MS = 60_000;

const state = globalThis as unknown as { dbUnavailableSince?: Record<string, number> };

export async function withDbFallback<T>(
  key: string,
  load: () => Promise<T>,
  fallback: () => T,
): Promise<T> {
  const failures = (state.dbUnavailableSince ??= {});
  if (Date.now() - (failures[key] ?? 0) > RETRY_AFTER_MS) {
    try {
      const value = await load();
      failures[key] = 0;
      return value;
    } catch (error) {
      failures[key] = Date.now();
      console.error(
        `${key} unavailable from the database, using the committed fallback for the next minute:`,
        error instanceof Error ? error.message.trim() : error,
      );
    }
  }
  return fallback();
}
