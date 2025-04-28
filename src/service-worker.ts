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
import { ExpirationPlugin } from "workbox-expiration";
// import { precacheAndRoute } from "workbox-precaching";
import { registerRoute } from "workbox-routing";
import {
  StaleWhileRevalidate,
  CacheFirst,
  NetworkOnly,
  // NetworkOnly,
  // NetworkFirst,
} from "workbox-strategies";
// import { BackgroundSyncPlugin } from "workbox-background-sync";
// import { CacheableResponsePlugin } from "workbox-cacheable-response";
import { Queue } from "workbox-background-sync";
import { bridge } from "@nativeAppApi/utils/MessageBridge";

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<string | { url: string; revision: string }>;
};
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const staticResources = self.__WB_MANIFEST;
// precacheAndRoute(staticResources)

clientsClaim();
// clientsClaim заставляет новый активный сервис-воркер сразу же захватить все доступные клиенты (открытые вкладки ).
// precacheAndRoute(self.__WB_MANIFEST);
// self.__WB_MANIFEST — это манифест, который содержит список URL-адресов ресурсов, которые должны быть предварительно кэшированы. Этот манифест обычно генерируется автоматически в процессе сборки вашего приложения (например, с помощью инструментов, таких как Workbox или Create React App
// precacheAndRoute() — выполняет две основные задачи:
// 1. Предварительное кэширование (Precaching): Функция кэширует все ресурсы, перечисленные в манифесте, во время установки сервис-воркера. Это означает, что эти ресурсы будут доступны офлайн.
// 2. Маршрутизация (Routing): Функция настраивает маршрутизацию таким образом, чтобы запросы к этим ресурсам обслуживались из кэша, если они доступны. Если ресурс не найден в кэше, он может быть загружен с сервера.
// https://cra.link/PWA
// https://developers.google.com/web/fundamentals/architecture/app-shell

// В этом примере, если POST-запрос на /posts проваливается из-за отсутствия интернета, он будет добавлен в очередь postsQueue и будет пытаться повторно отправиться в течение 24 часов. Если запрос не будет успешно отправлен в течение этого времени, он будет удален из очереди.
// const bgSyncPlugin = new BackgroundSyncPlugin("myQueueName", {
//   maxRetentionTime: 24 * 60, // Попытка выполнения повторного запроса будет выполнена в течение 24 часов (в минутах)
// });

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
    plugins: [
      // Ограничиваем количество кэшированных записей до 50, удаляя старые при необходимости
      // new ExpirationPlugin({ maxEntries: 50 }),
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 24 * 60 * 60, // 24 часа
      }),
    ],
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
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 24 * 60 * 60, // 24 часа
      }),
    ],
  })
);

registerRoute(
  ({ url }) => url.pathname.startsWith("/api/app/userSettings"),
  new StaleWhileRevalidate({
    cacheName: "user-settings-cache",
    plugins: [
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 24 * 60 * 60, // 24 часа
      }),
    ],
  })
);
// Кэширование для /api/v1/Objects/FileInfo/{bucket}
registerRoute(
  ({ url }) => url.pathname.startsWith("/api/v1/Objects/fileInfo/"),
  new StaleWhileRevalidate({
    cacheName: "file-info-cache",
    plugins: [
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 24 * 60 * 60, // 24 часа
      }),
    ],
  })
);

// Кэширование для /api/v1/Objects/Download/{bucket}
registerRoute(
  ({ url }) => url.pathname.startsWith("/api/v1/objects/download/"),
  new CacheFirst({
    cacheName: "images-cache",
    plugins: [
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 7 * 24 * 60 * 60,
      }),
    ],
  })
);

// // Логирование запросов для отладки
// self.addEventListener("fetch", (event) => {
//   console.log("Обрабатывается запрос:", event.request.url);
// });

const queue = new Queue("myQueueName", {
  maxRetentionTime: 24 * 60, // Максимальное время хранения запросов (в минутах)
});

// Кастомный плагин для обработки запросов с обновлением токена
const tokenRefreshPlugin = {
  fetchDidFail: async ({ request }: { request: Request }): Promise<void> => {
    // Добавляем запрос в очередь, если он не удался
    await queue.pushRequest({ request });
  },
};

// Регистрируем маршрут с использованием кастомного плагина
registerRoute(
  ({ url }) =>
    url.pathname.toLowerCase().startsWith("/api/v1/objects/createfolder/") &&
    url.searchParams.has("name"),
  new NetworkOnly({
    plugins: [tokenRefreshPlugin],
  }),
  "POST"
);

self.addEventListener("message", async (event) => {
  console.log("from worker: event", event);

  if (event.data.type === "SYNC_NOW") {
    (async () => {
      try {
        // Получаем все запросы из очереди
        const entries = await queue.getAll();

        for (const entry of entries) {
          try {
            // Обновляем токен перед повторной отправкой запроса
            const newToken = await sendMessageToClient({
              type: "refreshToken",
            });

            console.log("nweTok", newToken);

            if (newToken) {
              // Клонируем запрос и обновляем заголовок Authorization
              const newRequest = new Request(entry.request, {
                headers: {
                  ...entry.request.headers,
                  Authorization: `Bearer ${newToken}`,
                },
              });

              // Повторяем запрос с обновленным токеном
              const response = await fetch(newRequest);
              if (response.ok) {
                // Удаляем запрос из очереди, если он успешно отправлен
                await queue.shiftRequest();
              }
            }
          } catch (error) {
            console.error("Ошибка при повторной отправке запроса:", error);
          }
        }
      } catch (error) {
        console.error("Ошибка при обработке очереди:", error);
      }
    })();
  }
});

// Регистрируем событие синхронизации
// self.addEventListener("sync", (event: any) => {
//   console.log("sync", event);

//   if (event.tag === "workbox-background-sync:myQueueName") {
//     event.waitUntil(
//       (async () => {
//         try {
//           // Получаем все запросы из очереди
//           const entries = await queue.getAll();

//           for (const entry of entries) {
//             try {
//               // Обновляем токен перед повторной отправкой запроса
//               const newToken = await sendMessageToClient({
//                 type: "refreshToken",
//               });

//               console.log("nweTok", newToken);

//               if (newToken) {
//                 // Клонируем запрос и обновляем заголовок Authorization
//                 const newRequest = new Request(entry.request, {
//                   headers: {
//                     ...entry.request.headers,
//                     Authorization: `Bearer ${newToken}`,
//                   },
//                 });

//                 // Повторяем запрос с обновленным токеном
//                 const response = await fetch(newRequest);
//                 if (response.ok) {
//                   // Удаляем запрос из очереди, если он успешно отправлен
//                   await queue.shiftRequest();
//                 }
//               }
//             } catch (error) {
//               console.error("Ошибка при повторной отправке запроса:", error);
//             }
//           }
//         } catch (error) {
//           console.error("Ошибка при обработке очереди:", error);
//         }
//       })()
//     );
//   }
// });

// Функция для отправки сообщений клиенту
const sendMessageToClient = async (message: any): Promise<string | null> => {
  const clients = await self.clients.matchAll({ type: "window" });
  for (const client of clients) {
    const response = await new Promise((resolve) => {
      const channel = new MessageChannel();
      channel.port1.onmessage = (event) => resolve(event.data);
      client.postMessage(message, [channel.port2]);
    });
    return response as string;
  }
  return null;
};

// const queue = new Queue("api-queue", {
//   maxRetentionTime: 24 * 60, // 24 часа в минутах
// });

// // Регистрация маршрута для отложенных запросов
// registerRoute(
//   ({ url }) =>
//     url.pathname.toLowerCase().startsWith("/api/v1/objects/createfolder/") &&
//     url.searchParams.has("name"),
//   new NetworkOnly({
//     plugins: [
//       {
//         fetchDidFail: async ({ request }) => {
//           await queue.pushRequest({ request });
//           // Сообщаем основному потоку о новом запросе в очереди
//           sendMessageToClient({ type: "QUEUE_UPDATED" });
//         },
//       },
//     ],
//   }),
//   "POST"
// );

// // Обработчик сообщений от основного потока
// self.addEventListener("message", async (event) => {
//   console.log("from worker: event", event);

//   if (event.data.type === "SYNC_NOW") {
//     await processQueue();
//   }
// });

// // Общая функция обработки очереди
// const processQueue = async () => {
//   const entries = await queue.getAll();
//   console.log("entries", entries);

//   for (const entry of entries) {
//     try {
//       const newToken = await sendMessageToClient({ type: "REFRESH_TOKEN" });
//       console.log("newToken ", newToken);

//       if (!newToken) {
//         console.log("Не удалось обновить токен");
//         continue;
//       }

//       const newRequest = new Request(entry.request, {
//         headers: {
//           ...entry.request.headers,
//           Authorization: `Bearer ${newToken}`,
//         },
//       });
//       console.log("newRequest", newRequest);

//       const response = await fetch(newRequest);
//       console.log("response", response);

//       if (response.ok) {
//         console.log("shiftRequest");

//         await queue.shiftRequest();
//       }
//     } catch (error) {
//       console.error("Ошибка повтора запроса:", error);
//     }
//   }
// };

// // Функция для обмена сообщениями с клиентом
// const sendMessageToClient = async (message: any): Promise<any> => {
//   console.log("sendMessageToClient", message);

//   const clients = await self.clients.matchAll({ type: "window" });
//   const channel = new MessageChannel();

//   return new Promise((resolve) => {
//     channel.port1.onmessage = (event) => resolve(event.data);

//     for (const client of clients) {
//       client.postMessage(message, [channel.port2]);
//     }
//   });
// };
// const bridge = new MessageBridge("app-channel");
// const bridge2 = new MessageBridge("second-channel");
// const bridge = messageBridge.listen("app-channel");
// const bridge2 = messageBridge.listen("second-channel");

// Подписка на сообщения от клиента
// bridge.on("FORCE_RELOAD", (message) => {
//   console.log(
//     "Service-worker FORCE_RELOAD && send CACHE_UPDATED +++++",
//     message
//   );
//   bridge.send({
//     type: "CACHE_UPDATED",
//     sender: "service-worker",
//     payload: { status: "success" },
//   });
// });

bridge.on("SYNC", async (message) => {
  console.log("SYNC++++", message);
  const updateTokenBeforeRequest = async () => {
    try {
      // Получаем все запросы из очереди
      const entries = await queue.getAll();

      for (const entry of entries) {
        try {
          // Обновляем токен перед повторной отправкой запроса
          const newToken = await sendMessageToClient({
            type: "refreshToken",
          });

          console.log("nweTok", newToken);

          if (newToken) {
            // Клонируем запрос и обновляем заголовок Authorization
            const newRequest = new Request(entry.request, {
              headers: {
                ...entry.request.headers,
                Authorization: `Bearer ${newToken}`,
              },
            });

            // Повторяем запрос с обновленным токеном
            const response = await fetch(newRequest);
            if (response.ok) {
              // Удаляем запрос из очереди, если он успешно отправлен
              await queue.shiftRequest();
            }
          }
        } catch (error) {
          console.error("Ошибка при повторной отправке запроса:", error);
        }
      }
    } catch (error) {
      console.error("Ошибка при обработке очереди:", error);
    }
  };
  await updateTokenBeforeRequest();
  bridge.send({ type: "FORCE_RELOAD" });
});
