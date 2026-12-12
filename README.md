# Level Up

Учебный проект о видеоиграх: одностраничный сайт, API на Express и PostgreSQL. Сайт содержит фильтр по жанрам и избранное в `localStorage`; API хранит сведения об играх в базе данных.

**Стек:** HTML, CSS, JavaScript, Node.js, Express 5, Sequelize 6, PostgreSQL 18, Docker Compose.

## Запуск

При первом запуске скопируйте `.env.example` в `.env` и задайте `DB_PASSWORD`. Затем из корня проекта:

```powershell
docker compose up --build -d
```

Сайт и API: `http://localhost:3000`. Миграции выполняются при запуске API. Остановить контейнеры: `docker compose down`.

Для подключения через pgAdmin: сервер `localhost`, порт `5433`, база `level_up`, пользователь `postgres`, пароль из локального `.env`. Данные сохраняются в Docker volume `postgres_data`.

## API

| Метод | Путь | Результат |
|---|---|---|
| GET | `/games` | Список игр из PostgreSQL |
| GET | `/games/:id` | Игра по ID |
| POST | `/games` | Создать игру (`name`, `genre`, `description`) |
| PATCH | `/games/:id` | Изменить поля игры |
| DELETE | `/games/:id` | Удалить игру |

Пример тела для `POST /games`:

```json
{"name":"Neon Forest","genre":"Приключение","description":"Исследование светящегося леса."}
```

Код сайта — в `apps/web`, сервер и миграции — в `apps/server`, отчётные материалы — в `apps/docs`. Первая миграция создаёт таблицу `games`, вторая добавляет четыре игры с сайта. Историю миграций Sequelize хранит в таблице `SequelizeMeta`.
