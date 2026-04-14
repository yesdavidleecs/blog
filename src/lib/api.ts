import type { PostRead } from "../types/post";

const CACHE_TTL_MS = 5 * 60 * 1000;

type CacheEntry<T> = { value: T; expiresAt: number };

const memoryCache = new Map<string, CacheEntry<unknown>>();

function cacheGet<T>(key: string): T | undefined {
  const entry = memoryCache.get(key) as CacheEntry<T> | undefined;
  if (entry === undefined) return undefined;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return undefined;
  }
  return entry.value;
}

function cacheSet<T>(key: string, value: T): void {
  memoryCache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

function cacheKey(...parts: string[]): string {
  return parts.join("|");
}

function apiBase(): string {
  const url = import.meta.env.VITE_API_URL;
  if (typeof url === "string" && url.length > 0) {
    return url.replace(/\/$/, "");
  }
  return "https://alfred.fastapicloud.dev";
}

/** Wraps `fetch` so connection failures show a clear hint (browser often only reports "Failed to fetch"). */
async function apiFetch(input: string): Promise<Response> {
  try {
    return await fetch(input);
  } catch (e) {
    const base = apiBase();
    if (e instanceof TypeError) {
      throw new Error(
        `Cannot reach the API at ${base}. Check the service is up, or set VITE_API_URL in .env (e.g. http://localhost:8000 for a local API).`,
      );
    }
    throw e;
  }
}

export async function fetchPosts(): Promise<PostRead[]> {
  const key = cacheKey("posts", apiBase());
  const hit = cacheGet<PostRead[]>(key);
  if (hit !== undefined) {
    return hit;
  }

  const res = await apiFetch(`${apiBase()}/posts`);
  if (!res.ok) {
    throw new Error(`Could not load posts (${res.status})`);
  }
  const data = (await res.json()) as PostRead[];
  cacheSet(key, data);
  return data;
}

/** Returns `null` when the API responds with 404. (404 is not cached so a new post becomes visible without waiting.) */
export async function fetchPostBySlug(slug: string): Promise<PostRead | null> {
  const key = cacheKey("post", apiBase(), slug);
  const hit = cacheGet<PostRead>(key);
  if (hit !== undefined) {
    return hit;
  }

  const res = await apiFetch(
    `${apiBase()}/posts/slug/${encodeURIComponent(slug)}`,
  );
  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    throw new Error(`Could not load post (${res.status})`);
  }
  const data = (await res.json()) as PostRead;
  cacheSet(key, data);
  return data;
}
