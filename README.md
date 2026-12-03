# Блог

Приложение на **NestJS + PostgreSQL + Docker**. Пользователь регистрируется, входит, пишет посты и оставляет комментарии.

## Быстрый старт

```bash
cp .env.example .env
docker compose up -d
npm install
npm run start:dev
```

- Сайт: http://localhost:8080
- Swagger: http://localhost:8080/api/docs

Изменять и удалять посты и комментарии может только их автор.

## Разработка

```bash
npm run build
npm run start:prod
```

Таблицы в базе данных создаются автоматически при запуске.

## Структура

```
src/auth/       регистрация, вход, JWT
src/users/      пользователи
src/posts/      посты
src/comments/   комментарии
public/         фронтенд (HTML, CSS и JS)
```

## API

| Метод | Адрес | Описание |
|---|---|---|
| POST | `/auth/register` | регистрация |
| POST | `/auth/login` | вход, выдаёт JWT |
| GET | `/users` | все пользователи |
| GET | `/users/{id}` | один пользователь |
| GET/POST | `/posts` | список / создание поста |
| GET | `/posts/{id}` | один пост |
| PATCH/DELETE | `/posts/{id}` | изменить / удалить пост (только автор) |
| GET/POST | `/posts/{postId}/comments` | список / добавление комментария |
| PATCH/DELETE | `/comments/{id}` | изменить / удалить комментарий (только автор) |
