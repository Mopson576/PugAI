# pug AI

Чат, картинки и короткие клипы на API Алисы AI (Yandex AI Studio).

## Запуск в GitHub Codespaces (ключи в секретах репозитория)

1. Settings → Secrets and variables → Codespaces → New repository secret.
2. Добавьте `YANDEX_API_KEY` и `YANDEX_FOLDER_ID`.
3. Code → Codespaces → Create codespace. В терминале выполните `npm start`.
4. Откройте порт 3000 на вкладке Ports. Оставьте его Private.

## Запуск на своём компьютере

1. Установите Node.js 18 или новее.
2. Скопируйте `.env.example` в `.env` и впишите API-ключ и folder ID из Yandex AI Studio.
3. Выполните `npm start` и откройте http://localhost:3000.

Клип — это анимация одной сгенерированной картинки, а не генерация видео.

Файл `.env` нельзя добавлять в репозиторий. GitHub Pages не подходит: приложению нужен сервер.

## Netlify

Подключите репозиторий к Netlify и добавьте переменные `YANDEX_API_KEY`, `YANDEX_FOLDER_ID`, `APP_PASSWORD`. Затем сделайте новый деплой. mops
