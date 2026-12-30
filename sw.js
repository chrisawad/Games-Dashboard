// Keep the prefix and message protocol so previously installed dashboards update in place.
const CACHE_PREFIX = "ultimate-games-dashboard::";
const VERSION = "v21";
const CACHE_NAME = CACHE_PREFIX + VERSION;
const root = self.registration.scope;
const absolute = path => new URL(path, root).href;
const indexUrl = absolute("index.html");
const catalogUrl = absolute("catalog.json");
const shell = [
  "styles.css", "app.js", "manifest.webmanifest",
  "assets/bricolage-latin.woff2", "assets/dm-sans.woff2", "assets/controller.svg",
  "assets/arcade-daylight.webp", "assets/arcade-evening.webp",
  "assets/little-sparks-art.svg", "assets/arrow-cube-art.svg", "assets/bus-jam-art.svg",
  "assets/glow-trail-art.svg", "assets/twilight-emblem.svg", "assets/queens-art.svg",
  "assets/tic-tac-toe-art.svg", "assets/boxes-art.svg", "assets/doodle-dash-art.svg",
  "assets/doodle-dash-ghost.svg", "assets/doodle-dash-pencil.svg",
  "assets/doodle-dash-plane.svg", "assets/doodle-dash-planet.svg",
  "icons/dashboard-180.png", "icons/dashboard-192.png", "icons/dashboard-512.png",
  "icons/dashboard-maskable.png"
];

async function cacheDashboard() {
  const [page, response] = await Promise.all([
    fetch(indexUrl, {cache: "reload"}),
    fetch(catalogUrl, {cache: "reload"})
  ]);
  if (!page.ok || !response.ok) throw new Error("Could not load the dashboard");
  // Pages can briefly serve assets from two releases during a rollout.
  if (!(await page.clone().text()).includes('name="dashboard-shell" content="' + VERSION + '"')) {
    throw new Error("Dashboard update is still deploying");
  }
  const games = await response.clone().json();
  if (!games.length) throw new Error("Could not cache the catalog");
  const files = new Set(shell);
  for (const game of games) {
    files.add(game.icon);
    if (game.cover) files.add(game.cover);
  }
  const existed = await caches.has(CACHE_NAME);
  const cache = await caches.open(CACHE_NAME);
  try {
    await cache.addAll([...files].map(path => new Request(absolute(path), {cache: "reload"})));
    await cache.put(indexUrl, page);
    await cache.put(catalogUrl, response);
  } catch (error) {
    if (!existed) await caches.delete(CACHE_NAME);
    throw error;
  }
}

self.addEventListener("install", event => event.waitUntil(cacheDashboard()));

self.addEventListener("message", event => {
  if (event.data?.type === "APPLY_DASHBOARD_UPDATE") event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(root)) return;
  const url = new URL(request.url);
  const path = url.origin + url.pathname;
  const isHome = request.mode === "navigate" && (path === root || path === indexUrl);
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    return await cache.match(isHome ? indexUrl : request) || fetch(request);
  })());
});
