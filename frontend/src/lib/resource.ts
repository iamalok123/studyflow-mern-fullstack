import { useCallback, useEffect, useSyncExternalStore } from 'react';

/**
 * Small stale-while-revalidate cache shared by every signed-in page.
 * Revisiting a page paints from memory at once and refreshes in the background,
 * and identical requests made at the same time share one network call.
 */
export interface Query<T> {
  key: string;
  fetch: () => Promise<T>;
}

export interface Snapshot<T = any> {
  data: T | undefined;
  error: any;
  isFetching: boolean;
}

interface Entry {
  snapshot: Snapshot;
  updatedAt: number;
  promise: Promise<any> | null;
  fetch: (() => Promise<any>) | null;
}

const EMPTY: Snapshot = { data: undefined, error: null, isFetching: false };
const DEFAULT_STALE_MS = 30_000;

const entries = new Map<string, Entry>();
const listeners = new Map<string, Set<() => void>>();
// Bumped on sign-in and sign-out so a slow response for one account can never land in another's cache.
let epoch = 0;

/* The tab's session storage keeps the last answers, so a reload paints at once and then refreshes. */
const STORE = 'studyflow:cache:';
const MAX_STORED_CHARS = 200_000;

const stored = (key: string): Snapshot => {
  try {
    const text = sessionStorage.getItem(STORE + key);
    return text ? { ...EMPTY, data: JSON.parse(text) } : EMPTY;
  } catch {
    return EMPTY;
  }
};

const store = (key: string, data: unknown) => {
  try {
    const text = JSON.stringify(data);
    if (text && text.length <= MAX_STORED_CHARS) sessionStorage.setItem(STORE + key, text);
    else sessionStorage.removeItem(STORE + key);
  } catch {
    // A full or blocked store only means the next reload loads normally.
  }
};

const clearStored = () => {
  try {
    for (const name of Object.keys(sessionStorage)) {
      if (name.startsWith(STORE)) sessionStorage.removeItem(name);
    }
  } catch {
    // Storage is unavailable, so there is nothing in it.
  }
};

const getEntry = (key: string): Entry => {
  let entry = entries.get(key);
  if (!entry) {
    // updatedAt 0 marks a restored answer as stale, so it is fetched again straight away.
    entry = { snapshot: stored(key), updatedAt: 0, promise: null, fetch: null };
    entries.set(key, entry);
  }
  return entry;
};

const publish = (key: string, entry: Entry, next: Partial<Snapshot>) => {
  entry.snapshot = { ...entry.snapshot, ...next };
  if ('data' in next) store(key, next.data);
  listeners.get(key)?.forEach((notify) => notify());
};

export const load = <T,>({ key, fetch }: Query<T>, staleMs = DEFAULT_STALE_MS): Promise<T> => {
  const entry = getEntry(key);
  entry.fetch = fetch;
  if (entry.promise) return entry.promise;
  if (entry.updatedAt && Date.now() - entry.updatedAt < staleMs) {
    return Promise.resolve(entry.snapshot.data as T);
  }

  const startedIn = epoch;
  const isCurrent = () => startedIn === epoch && entries.get(key) === entry && entry.promise === promise;
  const promise: Promise<T> = fetch().then(
    (data) => {
      if (isCurrent()) {
        entry.promise = null;
        entry.updatedAt = Date.now();
        publish(key, entry, { data, error: null, isFetching: false });
      }
      return data;
    },
    (error) => {
      if (isCurrent()) {
        entry.promise = null;
        publish(key, entry, { error, isFetching: false });
      }
      throw error;
    }
  );
  entry.promise = promise;
  publish(key, entry, { isFetching: true, error: null });
  return promise;
};

/** Start loading ahead of time (hover, route entry). Failures surface later, when the page itself asks. */
export const prefetch = (query: Query<any>) => {
  load(query).catch(() => {});
};

/** Update cached data in place, for optimistic UI. Does nothing if the key was never loaded. */
export const mutate = <T,>(key: string, update: (current: T) => T) => {
  const entry = entries.get(key);
  if (!entry || entry.snapshot.data === undefined) return;
  // Drop any request already in flight: it was sent before this change and would undo it.
  entry.promise = null;
  publish(key, entry, { data: update(entry.snapshot.data), isFetching: false });
};

/** Mark every key equal to, or nested under (`prefix:`), the given names as stale. Mounted ones refetch now. */
export const invalidate = (...names: string[]) => {
  for (const [key, entry] of entries) {
    if (!names.some((name) => key === name || key.startsWith(`${name}:`))) continue;
    entry.updatedAt = 0;
    entry.promise = null;
    if (listeners.get(key)?.size && entry.fetch) load({ key, fetch: entry.fetch }).catch(() => {});
  }
};

export const clearResources = () => {
  epoch += 1;
  entries.clear();
  clearStored();
  listeners.forEach((set) => set.forEach((notify) => notify()));
};

export const useResource = <T,>(query: Query<T> | null) => {
  const key = query?.key ?? null;

  const subscribe = useCallback(
    (notify: () => void) => {
      if (!key) return () => {};
      const set = listeners.get(key) ?? new Set();
      set.add(notify);
      listeners.set(key, set);
      return () => {
        set.delete(notify);
      };
    },
    [key]
  );
  const snapshot = useSyncExternalStore(subscribe, () => (key ? getEntry(key).snapshot : EMPTY)) as Snapshot<T>;

  useEffect(() => {
    if (query) load(query).catch(() => {});
    // The key identifies the query; fetchers are recreated on each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const refresh = useCallback(() => {
    if (key) invalidate(key);
  }, [key]);

  return {
    data: snapshot.data,
    error: snapshot.error,
    /** True only when there is nothing to show yet; background refreshes do not set it. */
    isLoading: !!key && snapshot.data === undefined && !snapshot.error,
    isFetching: snapshot.isFetching,
    refresh,
  };
};
