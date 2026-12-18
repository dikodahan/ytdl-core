"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { once } = require("node:events");
const { YoutubeDL, RequestClient, resolveExtractor, resolveListExtractor } = require("../../lib/index");
const { normalizeChannel } = require("../../lib/extractor/famelack/famelack-data");
const { FamelackIE } = require("../../lib/extractor/famelack");
const { runListCategories } = require("../../lib/web/list");
const { createWebServer } = require("../../lib/web/server");
const tokens = require("../../lib/web/tokens");

const ROOT = "https://data.famelack.com/tv";
const METADATA = {
  US: { country: "United States", hasChannels: true, channelCount: 2 },
  IL: { country: "Israel", hasChannels: true },
  UK: { country: "United Kingdom", channelCount: 1 },
  AI: { country: "Anguilla", hasChannels: false, channelCount: 1 },
};
const CHANNELS = [
  { nanoid: "Case_Sensitive-1", name: " First Channel ", sources: { streams: ["https://example.com/live.m3u8"] }, country: "US" },
  { nanoid: "Second2", name: "Second Channel", sources: { youtube: ["https://www.youtube-nocookie.com/embed/abc12345678"] } },
];

function catalog(t, respond) {
  const calls = [];
  t.mock.method(RequestClient.prototype, "json", async url => {
    calls.push(url);
    if (respond) return respond(url, calls.length);
    if (url === `${ROOT}/countries_metadata.json`) return structuredClone(METADATA);
    if (/^https:\/\/data\.famelack\.com\/tv\/(countries\/(us|il|uk)|categories\/(news|all))\.json$/.test(url)) {
      return structuredClone(CHANNELS);
    }
    assert.fail(`Unexpected catalog request: ${url}`);
  });
  return calls;
}

function client(t, service = "famelack") {
  const ydl = new YoutubeDL({ service });
  t.after(() => ydl.close());
  return ydl;
}

describe("Famelack country and channel discovery", () => {
  it("lists countries by default and follows their URLs to channel IDs and extraction", async t => {
    const calls = catalog(t);
    const ydl = client(t);
    const countries = await ydl.listCategories();
    assert.equal(countries.webpage_url, "https://famelack.com/tv");
    assert.deepEqual(countries.entries.map(x => x.id), ["IL", "UK", "US"]);
    const us = countries.entries.find(x => x.display_id === "us");
    const channels = await ydl.listVideos(us.url);
    assert.deepEqual(channels.entries.map(x => x.id), ["Case_Sensitive-1", "Second2"]);
    assert.equal(channels.entries[0].title, "First Channel");
    assert.equal(channels.next_page_url, null);
    const info = await ydl.extractInfo(channels.entries[0].url);
    assert.equal(info.id, "Case_Sensitive-1");
    assert.equal(info.formats[0].url, "https://example.com/live.m3u8");
    assert.deepEqual(calls, [`${ROOT}/countries_metadata.json`, `${ROOT}/countries/us.json`]);
    await assert.rejects(ydl.extractInfo("https://famelack.com/tv/us/case_sensitive-1"), /not found/);
  });

  it("accepts the homepage, country index, queries, and trailing slashes", async t => {
    catalog(t);
    const ydl = client(t);
    for (const url of ["https://famelack.com", "https://famelack.com/", "https://www.famelack.com/tv/?view=countries", "https://famelack.com/tv/countries/?x=1#top"]) {
      const result = await ydl.listCategories(url, { limit: 1 });
      assert.equal(result.entries.length, 1);
      assert.equal(result.entries[0].id, "IL");
    }
  });

  it("lists genre groups and normalizes the site's group aliases", async t => {
    const calls = catalog(t);
    const ydl = client(t);
    const genres = await ydl.listCategories("https://famelack.com/tv/categories/?x=1");
    assert.ok(genres.entries.some(x => x.id === "all"));
    assert.ok(genres.entries.some(x => x.id === "news"));
    assert.equal(genres.entries.some(x => x.id === "interactive" || x.id === "public"), false);
    const news = await ydl.listVideos(genres.entries.find(x => x.id === "news").url, { limit: 1 });
    assert.equal(news.entries.length, 1);
    assert.equal(news.entries[0].url, "https://famelack.com/tv/news/Case_Sensitive-1");
    await ydl.listVideos("https://famelack.com/tv/GB");
    await ydl.listVideos("https://famelack.com/tv/all-channels");
    assert.deepEqual(calls, [`${ROOT}/categories/news.json`, `${ROOT}/countries/uk.json`, `${ROOT}/categories/all.json`]);
  });

  it("routes only complete channel and group URLs to the appropriate operation", async t => {
    const calls = catalog(t);
    const ydl = client(t);
    assert.equal(resolveExtractor("https://famelack.com/tv/us/Case_Sensitive-1", "famelack"), FamelackIE);
    assert.equal(resolveListExtractor("https://famelack.com/tv/us?x=1", "famelack"), FamelackIE);
    for (const url of ["https://famelack.com/tv", "https://famelack.com/tv/countries", "https://famelack.com/tv/categories", "https://famelack.com/tv/us/Case_Sensitive-1/extra", "https://famelack.com.evil/tv/us/Case_Sensitive-1"]) {
      assert.equal(FamelackIE.suitable(url), false, url);
      assert.equal(FamelackIE.listUrlSupported(url), false, url);
    }
    await assert.rejects(ydl.listCategories("https://famelack.com/tv/us"), /use https:\/\/famelack.com\/tv/);
    await assert.rejects(ydl.listVideos("https://famelack.com/tv/us/Case_Sensitive-1"), /not a supported listing/);
    assert.equal(calls.length, 0);
  });

  it("expires cached catalogs and keeps different request clients isolated", async t => {
    t.mock.timers.enable({ apis: ["Date"], now: 1000 });
    const calls = catalog(t);
    const first = client(t);
    const second = client(t);
    await first.listCategories();
    await first.listVideos("https://famelack.com/tv/us");
    await first.listVideos("https://famelack.com/tv/us");
    await second.listCategories();
    await second.listVideos("https://famelack.com/tv/us");
    assert.equal(calls.length, 4);
    t.mock.timers.tick(5 * 60 * 1000 + 1);
    await first.listCategories();
    await first.listVideos("https://famelack.com/tv/us");
    assert.equal(calls.length, 6);
  });

  it("rejects malformed catalogs and retries failed requests", async t => {
    let value = { error: "unavailable" };
    const calls = catalog(t, () => value);
    const ydl = client(t);
    await assert.rejects(ydl.listVideos("https://famelack.com/tv/us"), /expected an array/);
    value = [{ name: "Missing ID" }];
    await assert.rejects(ydl.listVideos("https://famelack.com/tv/us"), /invalid channel nanoid/);
    value = [{ nanoid: "ID1", sources: { streams: "not an array" } }];
    await assert.rejects(ydl.listVideos("https://famelack.com/tv/us"), /expected a string array/);
    value = [{ nanoid: "ID1", sources: {} }];
    assert.equal((await ydl.listVideos("https://famelack.com/tv/us")).entries[0].id, "ID1");
    assert.equal(calls.length, 4);
  });

  it("rejects malformed country metadata without hiding it as an empty catalog", async t => {
    let value = [];
    catalog(t, () => value);
    const ydl = client(t);
    await assert.rejects(ydl.listCategories(), /expected an object/);
    value = { US: { country: "United States", hasChannels: "false" } };
    await assert.rejects(ydl.listCategories(), /invalid country metadata/);
    value = METADATA;
    assert.equal((await ydl.listCategories()).entries.length, 3);
  });

  it("preserves transport failures instead of returning an empty listing", async t => {
    catalog(t, () => { throw Object.assign(new Error("HTTP 503"), { statusCode: 503 }); });
    await assert.rejects(client(t).listCategories(), { statusCode: 503 });
  });

  it("keeps normalized source URLs intact", () => {
    const channel = normalizeChannel({ nanoid: "ID1", sources: { streams: ["https://example.com/live.m3u8?x=a%2Fb"], youtube: ["abc12345678"] }, isGeoBlocked: "false" });
    assert.equal(channel.streamUrls[0], "https://example.com/live.m3u8?x=a%2Fb");
    assert.equal(channel.isGeoBlocked, false);
  });
});

describe("category listing defaults and HTTP API", () => {
  it("lets sibling extractors choose their own default category URL", async t => {
    const seen = [];
    const { XVideosIE } = require("../../lib/extractor/xvideos");
    t.mock.method(XVideosIE.prototype, "listCategories", async function (url = "https://www.xvideos.com/") {
      seen.push(url);
      return { extractor: "xvideos", webpage_url: url, entries: [] };
    });
    await client(t, "xvideos").listCategories();
    assert.deepEqual(seen, ["https://www.xvideos.com/"]);
  });

  it("requires an explicit supported service for category HTTP requests", async () => {
    assert.equal((await runListCategories({})).status, 400);
    assert.equal((await runListCategories({ service: "missing" })).status, 400);
    assert.equal((await runListCategories({ service: "youtube" })).status, 400);
  });

  it("serves countries and their channel IDs through authenticated public endpoints", async t => {
    catalog(t);
    const dir = mkdtempSync(join(tmpdir(), "famelack-api-"));
    const store = new tokens.TokenStore(join(dir, "tokens.json"));
    const token = store.create("test").token;
    t.mock.method(tokens, "getTokenStore", () => store);
    const server = createWebServer();
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    t.after(async () => {
      server.closeAllConnections();
      await new Promise(resolve => server.close(resolve));
      rmSync(dir, { recursive: true, force: true });
    });
    const base = `http://127.0.0.1:${server.address().port}`;
    async function post(path, body, auth = false) {
      return fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json", ...(auth ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) });
    }
    assert.equal((await post("/api/v1/list-categories", { service: "famelack" })).status, 401);
    const response = await post("/api/v1/list-categories", { service: "famelack" }, true);
    assert.equal(response.status, 200);
    const countries = await response.json();
    assert.equal(countries.count, 3);
    const us = countries.entries.find(x => x.id === "US");
    const list = await post("/api/v1/list", { service: "famelack", url: us.url, limit: 1 }, true);
    assert.equal(list.status, 200);
    assert.equal((await list.json()).entries[0].id, "Case_Sensitive-1");
    assert.equal((await post("/api/list-categories", { service: "famelack" })).status, 200);
    const meta = await fetch(base + "/api/meta").then(r => r.json());
    assert.ok(meta.api.endpoints.some(x => x.path === "/api/v1/list-categories"));
  });
});

describe("Famelack live catalogs", { skip: process.env.YTDL_LIVE_TEST !== "1", timeout: 30000 }, () => {
  it("lists real countries and all IDs in US, Israel, and News groups", async t => {
    const ydl = client(t);
    const countries = await ydl.listCategories();
    assert.ok(countries.entries.length > 100);
    for (const scope of ["us", "il", "news"]) {
      const group = await ydl.listVideos(`https://famelack.com/tv/${scope}`);
      assert.ok(group.entries.length > 0);
      assert.equal(new Set(group.entries.map(x => x.id)).size, group.entries.length);
      assert.ok(group.entries.every(x => FamelackIE.suitable(x.url)));
      const info = await ydl.extractInfo(group.entries[0].url);
      assert.equal(info.id, group.entries[0].id);
      assert.ok(info.formats.length > 0);
    }
  });
});
