import { keyCloakService } from "./auth/keyCloak.service";

// Обработчик сообщений от сервис-воркера
navigator.serviceWorker.addEventListener("message", async (event) => {
  if (event.data.type === "refreshToken") {
    try {
      // Обновляем токен через keyCloakService
      await keyCloakService.checkAuth();
      const newToken = keyCloakService.token;
      console.log(newToken);
      
      // Отправляем обновленный токен обратно в сервис-воркер
      event.ports[0].postMessage(newToken);
    } catch (error) {
      console.error("Ошибка при обновлении токена:", error);
      event.ports[0].postMessage(null);
    }
  }
});
