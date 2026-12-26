# FILM!

[Открыть афишу](http://yarfilm.nomorepartiessite.ru/) · [API фильмов](http://yarfilm.nomorepartiessite.ru/api/afisha/films)

## Запуск через Docker Compose

Скопируйте в корне проекта `.env.example` в `.env` и задайте свои пароли для PostgreSQL и pgAdmin. Запустите Docker и выполните из корня проекта

```bash
docker compose up -d --build
```

Откройте [афишу](http://localhost) или [pgAdmin](http://localhost:8080). Для входа в pgAdmin используйте `PGADMIN_DEFAULT_EMAIL` и `PGADMIN_DEFAULT_PASSWORD`. При подключении к PostgreSQL из pgAdmin укажите хост `database`, порт `5432`, базу `POSTGRES_DB` и значения `DATABASE_USERNAME` и `DATABASE_PASSWORD` из `.env`.

При первом запуске на пустом томе PostgreSQL выполняет три SQL-скрипта из `backend/test`. Данные сохраняются после остановки проекта командой `docker compose down`. Контейнер `frontend` завершает работу после копирования сборки в общий том. Файлы сайта раздаёт Nginx.

## Проверка бэкенда

В каталоге `backend` выполните

```bash
npm ci
npm run lint
npm test
```

## Установка без Docker

### PostgreSQL

Создайте отдельного пользователя и пустую базу PostgreSQL. В примере пользователь `prac` владеет базой `prac`. Подключитесь к этой базе от имени её владельца и выполните по порядку файлы из `backend/test`:

1. `prac.init.sql` создаёт расширение `uuid-ossp` и таблицы фильмов и сеансов.
2. `prac.films.sql` загружает фильмы.
3. `prac.shedules.sql` загружает расписание.

### Бэкенд

В папке `backend` выполните `npm ci`. Скопируйте `.env.example` в `.env` и укажите параметры подключения:

* `DATABASE_DRIVER=postgres`
* `DATABASE_URL=postgres://localhost:5432/prac`
* `DATABASE_USERNAME` и `DATABASE_PASSWORD` — имя и пароль пользователя БД.
* `PORT=3000` — порт сервера.

Запустите сервер командой `npm run start:dev`.

### Фронтенд

В папке `frontend` выполните `npm install --no-save`. Для локального сервера задайте в `frontend/.env.local`:

```dotenv
VITE_API_URL=http://localhost:3000/api/afisha
VITE_CDN_URL=http://localhost:3000/content/afisha
```

Запустите `npm run dev` и откройте адрес, который выведет Vite.

## Проверка API

Запустите backend и тестовую базу, затем в отдельной папке выполните:

```bash
git clone --depth 1 https://git.sourcecraft.dev/practicum/tests-back-to-the-film.git
cd tests-back-to-the-film
BASE_URL=http://localhost:3000/api/afisha/ bash api/run.sh
```

Нужен Node.js 18 или новее. Проверки изменяют данные: используйте отдельную тестовую базу. Результаты выводятся в консоль и `api/test-results/results.json`.
