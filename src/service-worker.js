const CACHE_PREFIX = "pocket-sidekick:" + self.registration.scope + ":";
const CACHE_NAME = CACHE_PREFIX + "__POCKET_VERSION__";
const SHELL = __POCKET_SHELL__;
const ASSET_URLS = new Set(SHELL.slice(1).map(path => new URL(path, self.registration.scope).href));

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key)),
  )));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(async () =>
      (await (await caches.open(CACHE_NAME)).match("./")) ?? Response.error(),
    ));
  } else if (ASSET_URLS.has(request.url)) {
    event.respondWith(caches.open(CACHE_NAME).then(async cache => (await cache.match(request)) ?? fetch(request)));
  }
});
