// ===== 設定 =====
const CACHE_VERSION = "v1.0.0";
const CACHE_NAME = "darts-pwa-" + CACHE_VERSION;

// キャッシュするファイル一覧
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./dartboard.png",
  "./dart.png",
  "./icon-192.png",
  "./icon-512.png"
];

// ===== インストール =====
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS);
    })
  );
  // すぐに有効化
  self.skipWaiting();
});

// ===== 有効化（古いキャッシュ削除） =====
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// ===== フェッチ（オフライン対応） =====
self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      // キャッシュがあればそれを返す
      if (response) return response;

      // なければネットから取得してキャッシュ
      return fetch(event.request).then(fetchResponse => {
        // GET以外はキャッシュしない
        if (
          event.request.method !== "GET" ||
          !fetchResponse ||
          fetchResponse.status !== 200
        ) {
          return fetchResponse;
        }

        const responseClone = fetchResponse.clone();
        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, responseClone);
        });

        return fetchResponse;
      });
    }).catch(() => {
      // 完全オフライン時のフォールバック（必要なら）
      // return caches.match("./index.html");
    })
  );
});
