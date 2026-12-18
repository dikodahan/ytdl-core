import type { CategoryListEntry } from "../_shared/page-links";
import type { VideoListEntry } from "../../core/video-list";
import type { RequestClient } from "../../networking/request";

export const FAMELACK_DATA_ROOT =
  "https://data.famelack.com/tv";

export const FAMELACK_TV_CATEGORIES = [
  "all",
  "animation",
  "auto",
  "business",
  "classic",
  "comedy",
  "cooking",
  "culture",
  "documentary",
  "education",
  "entertainment",
  "family",
  "general",
  "kids",
  "legislative",
  "lifestyle",
  "movies",
  "music",
  "news",
  "outdoor",
  "relax",
  "religious",
  "science",
  "series",
  "shop",
  "show",
  "sports",
  "top-news",
  "travel",
  "weather",
] as const;

export interface RawFamelackChannel {
  nanoid: string;
  name?: string;
  sources?: { streams?: string[]; youtube?: string[] };
  languages?: string[];
  country?: string;
  isGeoBlocked?: boolean;
}

export interface FamelackChannel {
  nanoid: string;
  name: string;
  country: string | null;
  languages: string[];
  streamUrls: string[];
  youtubeUrls: string[];
  isGeoBlocked: boolean;
}

export interface FamelackCountryMeta {
  country: string;
  capital?: string;
  timeZone?: string;
  hasChannels?: boolean;
  channelCount?: number;
}

type Cached<T> = { value: T; expiresAt: number };

const CATALOG_TTL_MS = 5 * 60 * 1000;
const metadataCache = new WeakMap<RequestClient, Cached<Record<string, FamelackCountryMeta>>>();
const channelListCache = new WeakMap<RequestClient, Map<string, Cached<FamelackChannel[]>>>();

export function normalizeFamelackScope(scope: string): string {
  const normalized = scope.trim().toLowerCase();
  if (!/^[a-z0-9+-]+$/.test(normalized)) {
    throw new Error("famelack: invalid country or category scope");
  }
  if (normalized === "gb") return "uk";
  if (normalized === "all-channels") return "all";
  return normalized;
}

function record(value: unknown, context: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`famelack: invalid ${context}: expected an object`);
  }
  return value as Record<string, unknown>;
}

function strings(value: unknown, context: string): string[] {
  if (value == null) return [];
  if (!Array.isArray(value) || value.some(item => typeof item !== "string")) {
    throw new Error(`famelack: invalid ${context}: expected a string array`);
  }
  return value.filter(item => item.length > 0);
}

export function isCountryScope(scope: string): boolean {
  return /^[a-z]{2}$/i.test(scope);
}

export function channelPageUrl(scope: string, nanoid: string): string {
  return `https://famelack.com/tv/${normalizeFamelackScope(scope)}/${encodeURIComponent(nanoid)}`;
}

export function listingPageUrl(scope: string): string {
  return `https://famelack.com/tv/${normalizeFamelackScope(scope)}`;
}

function titleCaseSlug(slug: string): string {
  return slug
    .split(/[-_]+/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function normalizeChannel(value: unknown): FamelackChannel {
  const raw = record(value, "channel");
  if (typeof raw.nanoid !== "string" || !/^[A-Za-z0-9_-]+$/.test(raw.nanoid)) {
    throw new Error("famelack: invalid channel nanoid");
  }
  const sources = raw.sources == null ? {} : record(raw.sources, `sources for ${raw.nanoid}`);
  return {
    nanoid: raw.nanoid,
    name: typeof raw.name === "string" ? raw.name.trim() || "[Unnamed]" : "[Unnamed]",
    country: typeof raw.country === "string" ? raw.country.toLowerCase() : null,
    languages: strings(raw.languages, `languages for ${raw.nanoid}`),
    streamUrls: strings(sources.streams, `streams for ${raw.nanoid}`),
    youtubeUrls: strings(sources.youtube, `YouTube sources for ${raw.nanoid}`),
    isGeoBlocked: raw.isGeoBlocked === true,
  };
}

function youtubeWatchUrl(embedOrWatchUrl: string): string | null {
  const m =
    embedOrWatchUrl.match(/(?:embed\/|v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/) ||
    embedOrWatchUrl.match(/^([A-Za-z0-9_-]{11})$/);
  const id = m?.[1];
  return id ? `https://www.youtube.com/watch?v=${id}` : null;
}

export function youtubeWatchUrls(channel: FamelackChannel): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of channel.youtubeUrls) {
    const watch = youtubeWatchUrl(raw);
    if (!watch || seen.has(watch)) continue;
    seen.add(watch);
    out.push(watch);
  }
  return out;
}

export async function fetchCountriesMetadata(
  request: RequestClient,
): Promise<Record<string, FamelackCountryMeta>> {
  const cached = metadataCache.get(request);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  const data = record(
    await request.json<unknown>(`${FAMELACK_DATA_ROOT}/countries_metadata.json`),
    "country metadata",
  );
  const metadata: Record<string, FamelackCountryMeta> = {};
  for (const [code, value] of Object.entries(data)) {
    const meta = record(value, `metadata for ${code}`);
    if (
      !/^[A-Za-z]{2}$/.test(code) ||
      typeof meta.country !== "string" ||
      (meta.hasChannels != null && typeof meta.hasChannels !== "boolean") ||
      (meta.channelCount != null &&
        (typeof meta.channelCount !== "number" || !Number.isFinite(meta.channelCount) || meta.channelCount < 0))
    ) {
      throw new Error(`famelack: invalid country metadata for ${code}`);
    }
    metadata[code] = {
      country: meta.country,
      hasChannels: meta.hasChannels as boolean | undefined,
      channelCount: meta.channelCount as number | undefined,
      capital: typeof meta.capital === "string" ? meta.capital : undefined,
      timeZone: typeof meta.timeZone === "string" ? meta.timeZone : undefined,
    };
  }
  metadataCache.set(request, { value: metadata, expiresAt: Date.now() + CATALOG_TTL_MS });
  return metadata;
}

export async function fetchScopeChannels(
  request: RequestClient,
  scope: string,
): Promise<FamelackChannel[]> {
  const normalized = normalizeFamelackScope(scope);
  const kind = isCountryScope(normalized) ? "countries" : "categories";
  const key = `${kind}:${normalized}`;
  let cache = channelListCache.get(request);
  const cached = cache?.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  const data = await request.json<unknown>(`${FAMELACK_DATA_ROOT}/${kind}/${normalized}.json`);
  if (!Array.isArray(data)) {
    throw new Error(`famelack: invalid channel catalog for ${normalized}: expected an array`);
  }
  const channels = data.map(normalizeChannel);
  if (!cache) {
    cache = new Map();
    channelListCache.set(request, cache);
  }
  cache.set(key, { value: channels, expiresAt: Date.now() + CATALOG_TTL_MS });
  return channels;
}

export async function findChannel(
  request: RequestClient,
  scope: string,
  nanoid: string,
): Promise<FamelackChannel | null> {
  const list = await fetchScopeChannels(request, scope);
  return list.find(entry => entry.nanoid === nanoid) ?? null;
}

export function channelsToListEntries(
  channels: FamelackChannel[],
  scope: string,
): VideoListEntry[] {
  return channels.map(channel => ({
    id: channel.nanoid,
    url: channelPageUrl(scope, channel.nanoid),
    title: channel.name,
    display_id: channel.nanoid,
  }));
}

export async function buildCountryCategories(
  request: RequestClient,
): Promise<CategoryListEntry[]> {
  const metadata = await fetchCountriesMetadata(request);
  return Object.entries(metadata)
    .filter(([, meta]) => meta.hasChannels ?? (meta.channelCount ?? 0) > 0)
    .map(([code, meta]) => ({
      id: code,
      title: meta.country,
      url: listingPageUrl(code),
      display_id: code.toLowerCase(),
    }))
    .sort((a, b) => a.title.localeCompare(b.title));
}

export function buildTvCategoryIndex(): CategoryListEntry[] {
  return FAMELACK_TV_CATEGORIES.map(slug => ({
    id: slug,
    title: titleCaseSlug(slug),
    url: listingPageUrl(slug),
    display_id: slug,
  }));
}
