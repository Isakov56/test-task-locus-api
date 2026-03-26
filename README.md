# Locus API

REST API built with NestJS for querying RNACentral locus data. JWT authentication, role-based access control, auto-generated Swagger documentation.

REST API на базе NestJS для запросов данных о локусах из базы RNACentral. JWT-аутентификация, ролевой доступ, автоматическая документация Swagger.

## Stack / Стек

- **NestJS** + **TypeScript**
- **TypeORM** (PostgreSQL, no raw SQL / без сырых SQL-запросов)
- **Passport + JWT** — authentication / аутентификация
- **Swagger/OpenAPI** — auto-generated docs / автогенерируемая документация

## Requirements / Требования

- Node.js >= 18
- npm

## Setup & Run / Запуск

### 1. Install dependencies / Установить зависимости

```bash
npm install
```

### 2. Create `.env` file / Создать файл `.env`

Copy `.env.example` and fill in the values:

Скопировать `.env.example` и заполнить значения:

```bash
cp .env.example .env
```

`.env` contents / содержимое `.env`:

```env
DB_HOST=hh-pgsql-public.ebi.ac.uk
DB_PORT=5432
DB_NAME=pfmegrnargs
DB_USER=reader
DB_PASSWORD=NWDMCE5xdipIjRrp

JWT_SECRET=any-secret-string

ADMIN_PASSWORD=admin123
NORMAL_PASSWORD=normal123
LIMITED_PASSWORD=limited123
```

DB connection details from / данные для подключения к БД: https://rnacentral.org/help/public-database

### 3. Start the server / Запустить сервер

```bash
npm run start
```

After startup / после запуска:
- API: `http://localhost:3000`
- Swagger docs / документация: `http://localhost:3000/api/docs`

### Other run modes / Другие режимы запуска

| Command / Команда | Description / Описание |
|---|---|
| `npm run start` | Normal start / обычный запуск |
| `npm run start:dev` | Watch mode / перезапуск при изменениях |
| `npm run build && npm run start:prod` | Production build / продакшн-сборка |

---

## Authentication / Аутентификация

### Users / Пользователи

Three pre-defined users (credentials set in `.env`):

Три предопределённых пользователя (логины/пароли задаются в `.env`):

| Username / Логин | Password / Пароль | Role / Роль |
|-------|--------|------|
| admin | admin123 | admin |
| normal | normal123 | normal |
| limited | limited123 | limited |

### Get a token / Получение токена

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

Response / ответ: `{ "accessToken": "<jwt-token>" }`

### Using the token / Использование токена

Add this header to all requests / добавлять заголовок ко всем запросам:

```
Authorization: Bearer <jwt-token>
```

---

## GET /locus

Main endpoint for querying locus data.

Основной эндпоинт для получения данных о локусах.

### Query Parameters / Параметры запроса

| Parameter / Параметр | Type / Тип | Description / Описание |
|----------|-----|----------|
| id | number[] | Filter by locus IDs (comma-separated) / фильтр по ID локусов |
| assemblyId | string | Filter by assembly ID (single value) / фильтр по ID сборки |
| regionId | number[] | Filter by region IDs (comma-separated) / фильтр по ID регионов |
| membershipStatus | string | Filter by membership status / фильтр по статусу членства |
| sideload | enum | `locusMembers` — include related data / включить связанные данные |
| page | number | Page number, default: 1 / номер страницы |
| limit | number | Rows per page, default: 1000, max: 5000 / строк на странице |
| sortBy | enum | `id`, `locusStart`, `locusStop`, `memberCount` |
| sortOrder | enum | `ASC` or `DESC` |

### Role Permissions / Права доступа по ролям

| Role / Роль | Access / Доступ |
|------|--------|
| **admin** | All columns + sideloading / все колонки + sideloading |
| **normal** | Only `rnc_locus` table data, sideloading forbidden (403) / только данные из таблицы `rnc_locus` |
| **limited** | Only loci with regionId in: 86118093, 86696489, 88186467 / только локусы из указанного списка |

### Examples / Примеры запросов

```bash
# Get 10 loci sorted by memberCount descending
# Получить 10 локусов, отсортированных по memberCount (убывание)
curl "http://localhost:3000/locus?limit=10&sortBy=memberCount&sortOrder=DESC" \
  -H "Authorization: Bearer <token>"

# With sideloading (admin only) / с подгрузкой связанных данных
curl "http://localhost:3000/locus?limit=5&sideload=locusMembers" \
  -H "Authorization: Bearer <token>"

# Filter by assemblyId / фильтр по assemblyId
curl "http://localhost:3000/locus?assemblyId=GRCh38&limit=5" \
  -H "Authorization: Bearer <token>"

# Pagination — page 2 / пагинация — вторая страница
curl "http://localhost:3000/locus?page=2&limit=50" \
  -H "Authorization: Bearer <token>"
```

### Response example / Пример ответа

```json
{
  "data": [
    {
      "id": 155095,
      "assemblyId": "ASM465v1",
      "locusName": "5328dc38...@4/311240-311627:1",
      "publicLocusName": "1FA5F2B3C3C69854",
      "chromosome": "4",
      "strand": "1",
      "locusStart": 311240,
      "locusStop": 311627,
      "memberCount": 6
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1622200,
    "totalPages": 162220
  }
}
```

---

## Tests / Тесты

```bash
# Unit tests / юнит-тесты
npm test

# E2E tests (requires DB connection) / E2E-тесты (нужно подключение к БД)
npm run test:e2e
```

---

## Project Structure / Структура проекта

```
src/
  auth/              — authentication (JWT, guards, roles) / аутентификация
  entities/          — TypeORM entities (rnc_locus, rnc_locus_members) / сущности
  locus/             — controller, service, DTO for GET /locus / контроллер и сервис
  main.ts            — entry point + Swagger setup / точка входа
  app.module.ts      — root module (DB connection, imports) / главный модуль
test/                — e2e tests / e2e-тесты
```
