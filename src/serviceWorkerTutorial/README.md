```javascript

# Отправка Сообщений из React-приложения в Service Worker
**
В React-приложении используется метод navigator.serviceWorker.controller.postMessage для отправки сообщений в Service Worker:
**
// В React-компоненте
componentDidMount() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready.then(registration => {
      this.registration = registration;
    });
  }
}

handleSendMessage = () => {
  if (this.registration && this.registration.active) {
    this.registration.active.postMessage({ action: 'hello-from-react' });
  }
};
