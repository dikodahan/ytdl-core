"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FAMELACK_TV_CATEGORIES = exports.FAMELACK_DATA_ROOT = void 0;
exports.normalizeFamelackScope = normalizeFamelackScope;
exports.isCountryScope = isCountryScope;
exports.channelPageUrl = channelPageUrl;
exports.listingPageUrl = listingPageUrl;
exports.normalizeChannel = normalizeChannel;
exports.youtubeWatchUrls = youtubeWatchUrls;
exports.fetchCountriesMetadata = fetchCountriesMetadata;
exports.fetchScopeChannels = fetchScopeChannels;
exports.findChannel = findChannel;
exports.channelsToListEntries = channelsToListEntries;
exports.buildCountryCategories = buildCountryCategories;
exports.buildTvCategoryIndex = buildTvCategoryIndex;
exports.FAMELACK_DATA_ROOT = "https://data.famelack.com/tv";
exports.FAMELACK_TV_CATEGORIES = [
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
];
const CATALOG_TTL_MS = 5 * 60 * 1000;
const metadataCache = new WeakMap();
const channelListCache = new WeakMap();
function normalizeFamelackScope(scope) {
    const normalized = scope.trim().toLowerCase();
    if (!/^[a-z0-9+-]+$/.test(normalized)) {
        throw new Error("famelack: invalid country or category scope");
    }
    if (normalized === "gb")
        return "uk";
    if (normalized === "all-channels")
        return "all";
    return normalized;
}
function record(value, context) {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        throw new Error(`famelack: invalid ${context}: expected an object`);
    }
    return value;
}
function strings(value, context) {
    if (value == null)
        return [];
    if (!Array.isArray(value) || value.some(item => typeof item !== "string")) {
        throw new Error(`famelack: invalid ${context}: expected a string array`);
    }
    return value.filter(item => item.length > 0);
}
function isCountryScope(scope) {
    return /^[a-z]{2}$/i.test(scope);
}
function channelPageUrl(scope, nanoid) {
    return `https://famelack.com/tv/${normalizeFamelackScope(scope)}/${encodeURIComponent(nanoid)}`;
}
function listingPageUrl(scope) {
    return `https://famelack.com/tv/${normalizeFamelackScope(scope)}`;
}
function titleCaseSlug(slug) {
    return slug
        .split(/[-_]+/)
        .filter(Boolean)
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
}
function normalizeChannel(value) {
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
function youtubeWatchUrl(embedOrWatchUrl) {
    const m = embedOrWatchUrl.match(/(?:embed\/|v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/) ||
        embedOrWatchUrl.match(/^([A-Za-z0-9_-]{11})$/);
    const id = m?.[1];
    return id ? `https://www.youtube.com/watch?v=${id}` : null;
}
function youtubeWatchUrls(channel) {
    const out = [];
    const seen = new Set();
    for (const raw of channel.youtubeUrls) {
        const watch = youtubeWatchUrl(raw);
        if (!watch || seen.has(watch))
            continue;
        seen.add(watch);
        out.push(watch);
    }
    return out;
}
async function fetchCountriesMetadata(request) {
    const cached = metadataCache.get(request);
    if (cached && cached.expiresAt > Date.now())
        return cached.value;
    const data = record(await request.json(`${exports.FAMELACK_DATA_ROOT}/countries_metadata.json`), "country metadata");
    const metadata = {};
    for (const [code, value] of Object.entries(data)) {
        const meta = record(value, `metadata for ${code}`);
        if (!/^[A-Za-z]{2}$/.test(code) ||
            typeof meta.country !== "string" ||
            (meta.hasChannels != null && typeof meta.hasChannels !== "boolean") ||
            (meta.channelCount != null &&
                (typeof meta.channelCount !== "number" || !Number.isFinite(meta.channelCount) || meta.channelCount < 0))) {
            throw new Error(`famelack: invalid country metadata for ${code}`);
        }
        metadata[code] = {
            country: meta.country,
            hasChannels: meta.hasChannels,
            channelCount: meta.channelCount,
            capital: typeof meta.capital === "string" ? meta.capital : undefined,
            timeZone: typeof meta.timeZone === "string" ? meta.timeZone : undefined,
        };
    }
    metadataCache.set(request, { value: metadata, expiresAt: Date.now() + CATALOG_TTL_MS });
    return metadata;
}
async function fetchScopeChannels(request, scope) {
    const normalized = normalizeFamelackScope(scope);
    const kind = isCountryScope(normalized) ? "countries" : "categories";
    const key = `${kind}:${normalized}`;
    let cache = channelListCache.get(request);
    const cached = cache?.get(key);
    if (cached && cached.expiresAt > Date.now())
        return cached.value;
    const data = await request.json(`${exports.FAMELACK_DATA_ROOT}/${kind}/${normalized}.json`);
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
async function findChannel(request, scope, nanoid) {
    const list = await fetchScopeChannels(request, scope);
    return list.find(entry => entry.nanoid === nanoid) ?? null;
}
function channelsToListEntries(channels, scope) {
    return channels.map(channel => ({
        id: channel.nanoid,
        url: channelPageUrl(scope, channel.nanoid),
        title: channel.name,
        display_id: channel.nanoid,
    }));
}
async function buildCountryCategories(request) {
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
function buildTvCategoryIndex() {
    return exports.FAMELACK_TV_CATEGORIES.map(slug => ({
        id: slug,
        title: titleCaseSlug(slug),
        url: listingPageUrl(slug),
        display_id: slug,
    }));
}
//# sourceMappingURL=famelack-data.js.map