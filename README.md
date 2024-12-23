# ds3fs-clientapp

## Установка и запуск

1. **Клонирование репозитория**:

   ```bash
   git clone https://gitlab.com/djem-solutions/misc/ds3fs-tools-2/ds3fs-clientapp.git
   cd ds3fs-clientapp
   ```

2. **Создание конфигурационного файла**:  
   На основе `.env.development.sample` создайте файл `.env.development.local` и настройте переменные окружения.

3. **Установка зависимостей**:

   ```bash
   npm install
   ```

4. **Запуск приложения**:
   ```bash
   npm start
   ```

---

## Проверка кода перед коммитом (Husky)

В проекте используется **Husky** для проверки кода перед выполнением коммита.  
Настроены следующие линтеры и форматеры:

- **ESLint**: проверка JavaScript/TypeScript кода.
- **Stylelint**: проверка SCSS и CSS.
- **Prettier**: форматирование кода.

**Автоматическая проверка запускается на этапах коммита с помощью Husky и lint-staged**.

---

## Настройка путей (Paths)

Для поддержки и расширения путей необходимо обновлять **два места**:

1. **craco.config.js**:  
   Используется для корректной работы плагинов при сборке и расширении путей.

2. **tsconfig.path.json**:  
   Обновляется для поддержки путей TypeScript.

**Пример из tsconfig.path.json**:

```json
{
  "compilerOptions": {
    "baseUrl": "./src",
    "paths": {
      "@modules/*": ["./modules/storage/*"],
      "@share/*": ["./share/*"],
      "@UIKit/*": ["./UIKit/index.ts"],
      "@assets/*": ["./assets/*"],
      "@core/layout": ["./layout/components"],
      "@core/auth": ["./auth"],
      "@core/api": ["./api/proxyBase"]
    }
  }
}
```
