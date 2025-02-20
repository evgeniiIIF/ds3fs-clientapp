/// <reference lib="webworker" />
/* eslint-disable no-restricted-globals */

// http://djemsolutions.com:11752/realms/Djems/protocol/openid-connect/auth?client_id=minio-client-pub&redirect_uri=http%3A%2F%2Flocalhost%3A3000%2F&state=2cef6809-72f1-47e6-8d30-e717e0c8725d&response_mode=fragment&response_type=code&scope=openid&nonce=c4385d2b-0420-4f8c-8858-7be27a43af9e&code_challenge=rFATHMgCUTxuJhpg3s_jQ0YnRtDSSTX1ZGVBu3M6K1E&code_challenge_method=S256

// This service worker can be customized!
// See https://developers.google.com/web/tools/workbox/modules
// for the list of available Workbox modules, or add any other
// code you'd like.
// You can also remove this file if you'd prefer not to use a
// service worker, and the Workbox build step will be skipped.

import { clientsClaim } from "workbox-core";
// import { ExpirationPlugin } from "workbox-expiration";
import { precacheAndRoute } from "workbox-precaching";
import { registerRoute } from "workbox-routing";
import {
  StaleWhileRevalidate,
  // CacheFirst,
  NetworkOnly,
  // NetworkFirst,
} from "workbox-strategies";
import { BackgroundSyncPlugin } from "workbox-background-sync";
// import { CacheableResponsePlugin } from "workbox-cacheable-response";

declare const self: ServiceWorkerGlobalScope;

clientsClaim();
// clientsClaim заставляет новый активный сервис-воркер сразу же захватить все доступные клиенты (открытые вкладки ).

precacheAndRoute(self.__WB_MANIFEST);
// self.__WB_MANIFEST — это манифест, который содержит список URL-адресов ресурсов, которые должны быть предварительно кэшированы. Этот манифест обычно генерируется автоматически в процессе сборки вашего приложения (например, с помощью инструментов, таких как Workbox или Create React App
// precacheAndRoute() — выполняет две основные задачи:
// 1. Предварительное кэширование (Precaching): Функция кэширует все ресурсы, перечисленные в манифесте, во время установки сервис-воркера. Это означает, что эти ресурсы будут доступны офлайн.
// 2. Маршрутизация (Routing): Функция настраивает маршрутизацию таким образом, чтобы запросы к этим ресурсам обслуживались из кэша, если они доступны. Если ресурс не найден в кэше, он может быть загружен с сервера.
// https://cra.link/PWA
// https://developers.google.com/web/fundamentals/architecture/app-shell

// В этом примере, если POST-запрос на /posts проваливается из-за отсутствия интернета, он будет добавлен в очередь postsQueue и будет пытаться повторно отправиться в течение 24 часов. Если запрос не будет успешно отправлен в течение этого времени, он будет удален из очереди.
const bgSyncPlugin = new BackgroundSyncPlugin("myQueueName", {
  maxRetentionTime: 24 * 60, // Попытка выполнения повторного запроса будет выполнена в течение 24 часов (в минутах)
});

// Регистрируем маршрут для обработки POST-запросов на /posts
registerRoute(
  ({ url }) => url.pathname === "/posts",
  new NetworkOnly({
    plugins: [bgSyncPlugin], // Используем плагин для фоновой синхронизации
  }),
  "POST" // Обрабатываем только POST-запросы
);

// skipWaiting заставляет новый сервис-воркер пропустить состояние ожидания и сразу же стать активным.
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// Кэширование списка бакетов
registerRoute(
  // Проверяем, является ли запрос к списку бакетов
  ({ request }) => request.url.includes("/api/v1/buckets"),
  new StaleWhileRevalidate({
    // Указываем имя кэша для списка бакетов
    cacheName: "buckets-cache",
  })
);


// Регистрация маршрута для кэширования GET-запросов к /api/v1/objects/listObjects/{id}
// Регистрируем маршрут для кэширования данных с конкретного API-эндпоинта
registerRoute(
  // Проверяем, что URL соответствует API-эндпоинту для получения списка объектов
  ({ url }) => url.pathname.startsWith("/api/v1/objects/listObjects/"),
  // Используем стратегию StaleWhileRevalidate для обслуживания запросов из кеша и обновления данных из сети
  new StaleWhileRevalidate({
    cacheName: "list-objects-cache",
    plugins: [
      // Ограничиваем количество кэшированных записей до 50, удаляя старые при необходимости
      // new ExpirationPlugin({ maxEntries: 50 }),
    ],
  })
);

registerRoute(
  ({ url }) =>
    url.pathname.toLowerCase().startsWith("/api/v1/objects/createfolder/") &&
    url.searchParams.has("name"),
  new NetworkOnly({
    plugins: [bgSyncPlugin],
  }),
  "POST"
);

// // Логирование запросов для отладки
// self.addEventListener("fetch", (event) => {
//   console.log("Обрабатывается запрос:", event.request.url);
// });
