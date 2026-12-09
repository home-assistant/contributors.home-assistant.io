// Reads a file that core generates in homeassistant/generated/, like
// integration_categories.json. Reading it from core at build time keeps the
// pages that show it in sync with core, without a copy to maintain here.

import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

// Keep the build moving when GitHub is slow.
const FETCH_TIMEOUT_MS = 10_000;
// A local build or `pnpm dev` reuses the file for a while, instead of asking
// GitHub on every run. A new build on Netlify is at least this old.
const CACHE_MAX_AGE_MS = 60 * 60 * 1000;

export function coreGeneratedSource(file: string): string {
  return `https://github.com/home-assistant/core/blob/dev/homeassistant/generated/${file}`;
}

// Throws when the file can't be read, or `isValid` rejects it.
export async function loadCoreGenerated<T>(file: string, isValid: (data: unknown) => boolean): Promise<T> {
  const cacheFile = path.join(process.cwd(), "node_modules/.cache", file);
  try {
    if (Date.now() - statSync(cacheFile).mtimeMs < CACHE_MAX_AGE_MS) {
      return JSON.parse(readFileSync(cacheFile, "utf8"));
    }
  } catch {
    // No cached file yet.
  }

  const response = await fetch(`https://raw.githubusercontent.com/home-assistant/core/dev/homeassistant/generated/${file}`, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`GitHub answered with HTTP ${response.status}`);
  }

  const data = await response.json();
  if (!isValid(data)) {
    throw new Error(`${file} does not have the expected shape`);
  }

  mkdirSync(path.dirname(cacheFile), { recursive: true });
  writeFileSync(cacheFile, JSON.stringify(data));
  return data;
}
