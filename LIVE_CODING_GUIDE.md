# Live Coding Guide — Workout Logger

**Nurassyl Zhumagul, IT-2501 · Assignment 2**

Все фрагменты взяты из финальных JavaScript files. Сначала закрой ответ и восстанови строку самостоятельно. После этого объясни, какой вход получает функция, что делает строка и что вернётся клиенту. Комментарий // ??? обозначает одну удалённую строку. Номера строк могут сдвинуться при дальнейших правках.

## Разбор с ответами

### server.js

#### 1. Module scope (строка 1)

Файл — `server.js`. Функция или участок — `Module scope`.

**Original code**

```js
import app from './app.js';

const PORT = process.env.PORT || 3000;
```

**Missing line**

```js
// ???

const PORT = process.env.PORT || 3000;
```

**Correct line**

```js
import app from './app.js';
```

**Зачем нужна строка** — Импортирует настроенное Express application.

**Если её удалить** — app будет undefined, сервер не запустится.

#### 2. Module scope (строка 3)

Файл — `server.js`. Функция или участок — `Module scope`.

**Original code**

```js
import app from './app.js';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
```

**Missing line**

```js
import app from './app.js';

// ???

app.listen(PORT, () => {
```

**Correct line**

```js
const PORT = process.env.PORT || 3000;
```

**Зачем нужна строка** — Читает переменную окружения или выбирает порт 3000.

**Если её удалить** — PORT не определён, запуск завершится ошибкой.

#### 3. Module scope / listen callback (строка 5)

Файл — `server.js`. Функция или участок — `Module scope / listen callback`.

**Original code**

```js
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
```

**Missing line**

```js
const PORT = process.env.PORT || 3000;

// ???
  console.log(`Server running at http://localhost:${PORT}`);
});
```

**Correct line**

```js
app.listen(PORT, () => {
```

**Зачем нужна строка** — Начинает слушать HTTP port и регистрирует callback запуска.

**Если её удалить** — Вызов отсутствует, сервер не запустится или файл станет синтаксически неправильным.

### app.js

#### 4. Module scope (строка 7)

Файл — `app.js`. Функция или участок — `Module scope`.

**Original code**

```js
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();
const publicFolder = fileURLToPath(new URL('./public/', import.meta.url));

```

**Missing line**

```js
import { notFound, errorHandler } from './middleware/errorHandler.js';

// ???
const publicFolder = fileURLToPath(new URL('./public/', import.meta.url));

```

**Correct line**

```js
const app = express();
```

**Зачем нужна строка** — Создаёт Express application.

**Если её удалить** — Все последующие app.use и app.get обратятся к неопределённому app.

#### 5. Module scope (строка 10)

Файл — `app.js`. Функция или участок — `Module scope`.

**Original code**

```js
const publicFolder = fileURLToPath(new URL('./public/', import.meta.url));

app.use(requestLogger);
app.use(express.json());
app.get('/', (req, res) => {
```

**Missing line**

```js
const publicFolder = fileURLToPath(new URL('./public/', import.meta.url));

// ???
app.use(express.json());
app.get('/', (req, res) => {
```

**Correct line**

```js
app.use(requestLogger);
```

**Зачем нужна строка** — Регистрирует request ID и логирование до остальных middleware.

**Если её удалить** — HTTP responses потеряют request ID, запросы не попадут в лог.

#### 6. Module scope (строка 11)

Файл — `app.js`. Функция или участок — `Module scope`.

**Original code**

```js

app.use(requestLogger);
app.use(express.json());
app.get('/', (req, res) => {
  res.sendFile('index.html', { root: publicFolder });
```

**Missing line**

```js

app.use(requestLogger);
// ???
app.get('/', (req, res) => {
  res.sendFile('index.html', { root: publicFolder });
```

**Correct line**

```js
app.use(express.json());
```

**Зачем нужна строка** — Разбирает JSON body, который отправлен с application/json.

**Если её удалить** — Пропадёт req.body, POST/PUT/PATCH не пройдут validation.

#### 7. GET / callback (строка 13)

Файл — `app.js`. Функция или участок — `GET / callback`.

**Original code**

```js
app.use(express.json());
app.get('/', (req, res) => {
  res.sendFile('index.html', { root: publicFolder });
});
app.use(express.static(publicFolder));
```

**Missing line**

```js
app.use(express.json());
app.get('/', (req, res) => {
  // ???
});
app.use(express.static(publicFolder));
```

**Correct line**

```js
  res.sendFile('index.html', { root: publicFolder });
```

**Зачем нужна строка** — Отправляет HTML для главной страницы.

**Если её удалить** — Callback не завершает response, открытие / зависнет.

#### 8. Module scope (строка 15)

Файл — `app.js`. Функция или участок — `Module scope`.

**Original code**

```js
  res.sendFile('index.html', { root: publicFolder });
});
app.use(express.static(publicFolder));
app.use('/api/workouts', workoutRoutes);
app.use(notFound);
```

**Missing line**

```js
  res.sendFile('index.html', { root: publicFolder });
});
// ???
app.use('/api/workouts', workoutRoutes);
app.use(notFound);
```

**Correct line**

```js
app.use(express.static(publicFolder));
```

**Зачем нужна строка** — Раздаёт CSS и браузерный JavaScript из public.

**Если её удалить** — Страница потеряет стили и функциональность.

#### 9. Module scope (строка 16)

Файл — `app.js`. Функция или участок — `Module scope`.

**Original code**

```js
});
app.use(express.static(publicFolder));
app.use('/api/workouts', workoutRoutes);
app.use(notFound);
app.use(errorHandler);
```

**Missing line**

```js
});
app.use(express.static(publicFolder));
// ???
app.use(notFound);
app.use(errorHandler);
```

**Correct line**

```js
app.use('/api/workouts', workoutRoutes);
```

**Зачем нужна строка** — Монтирует router на префикс /api/workouts.

**Если её удалить** — Рабочие API paths будут возвращать 404.

#### 10. Module scope (строка 18)

Файл — `app.js`. Функция или участок — `Module scope`.

**Original code**

```js
app.use('/api/workouts', workoutRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
```

**Missing line**

```js
app.use('/api/workouts', workoutRoutes);
app.use(notFound);
// ???

export default app;
```

**Correct line**

```js
app.use(errorHandler);
```

**Зачем нужна строка** — Подключает centralized error middleware после routes.

**Если её удалить** — Express будет использовать стандартный error handler без нашего JSON и requestId.

#### 11. Module scope (строка 20)

Файл — `app.js`. Функция или участок — `Module scope`.

**Original code**

```js
app.use(errorHandler);

export default app;
```

**Missing line**

```js
app.use(errorHandler);

// ???
```

**Correct line**

```js
export default app;
```

**Зачем нужна строка** — Экспорт нужен для import app в server.js.

**Если её удалить** — Node.js не сможет импортировать default export.

### routes/workoutRoutes.js

#### 12. Module scope (строка 9)

Файл — `routes/workoutRoutes.js`. Функция или участок — `Module scope`.

**Original code**

```js
import { methodNotAllowed } from '../middleware/errorHandler.js';

const router = Router();

router.route('/')
```

**Missing line**

```js
import { methodNotAllowed } from '../middleware/errorHandler.js';

// ???

router.route('/')
```

**Correct line**

```js
const router = Router();
```

**Зачем нужна строка** — Создаёт Express Router.

**Если её удалить** — Дальнейшие вызовы router.route завершатся ошибкой.

#### 13. Collection route (строка 12)

Файл — `routes/workoutRoutes.js`. Функция или участок — `Collection route`.

**Original code**

```js

router.route('/')
  .get(validateQuery, getWorkouts)
  .post(validateWorkout, createWorkout)
  .all(methodNotAllowed('GET, POST'));
```

**Missing line**

```js

router.route('/')
  // ???
  .post(validateWorkout, createWorkout)
  .all(methodNotAllowed('GET, POST'));
```

**Correct line**

```js
  .get(validateQuery, getWorkouts)
```

**Зачем нужна строка** — Регистрирует GET list и проверку query.

**Если её удалить** — GET /api/workouts попадёт в 405.

#### 14. Collection route (строка 13)

Файл — `routes/workoutRoutes.js`. Функция или участок — `Collection route`.

**Original code**

```js
router.route('/')
  .get(validateQuery, getWorkouts)
  .post(validateWorkout, createWorkout)
  .all(methodNotAllowed('GET, POST'));

```

**Missing line**

```js
router.route('/')
  .get(validateQuery, getWorkouts)
  // ???
  .all(methodNotAllowed('GET, POST'));

```

**Correct line**

```js
  .post(validateWorkout, createWorkout)
```

**Зачем нужна строка** — Связывает POST с validation и createWorkout.

**Если её удалить** — Создание станет недоступно, 405.

#### 15. Item route (строка 25)

Файл — `routes/workoutRoutes.js`. Функция или участок — `Item route`.

**Original code**

```js

router.route('/:id')
  .get(getWorkout)
  .put(validateWorkout, replaceWorkout)
  .patch(validateWorkout, patchWorkout)
```

**Missing line**

```js

router.route('/:id')
  // ???
  .put(validateWorkout, replaceWorkout)
  .patch(validateWorkout, patchWorkout)
```

**Correct line**

```js
  .get(getWorkout)
```

**Зачем нужна строка** — Маршрут GET по id возвращает конкретную запись.

**Если её удалить** — GET по id вернёт 405.

#### 16. Item route (строка 26)

Файл — `routes/workoutRoutes.js`. Функция или участок — `Item route`.

**Original code**

```js
router.route('/:id')
  .get(getWorkout)
  .put(validateWorkout, replaceWorkout)
  .patch(validateWorkout, patchWorkout)
  .delete(deleteWorkout)
```

**Missing line**

```js
router.route('/:id')
  .get(getWorkout)
  // ???
  .patch(validateWorkout, patchWorkout)
  .delete(deleteWorkout)
```

**Correct line**

```js
  .put(validateWorkout, replaceWorkout)
```

**Зачем нужна строка** — Полная замена проходит validation.

**Если её удалить** — PUT по id будет возвращать 405.

#### 17. Item route (строка 27)

Файл — `routes/workoutRoutes.js`. Функция или участок — `Item route`.

**Original code**

```js
  .get(getWorkout)
  .put(validateWorkout, replaceWorkout)
  .patch(validateWorkout, patchWorkout)
  .delete(deleteWorkout)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));
```

**Missing line**

```js
  .get(getWorkout)
  .put(validateWorkout, replaceWorkout)
  // ???
  .delete(deleteWorkout)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));
```

**Correct line**

```js
  .patch(validateWorkout, patchWorkout)
```

**Зачем нужна строка** — Частичное редактирование проходит validation.

**Если её удалить** — PATCH по id будет возвращать 405.

#### 18. Item route (строка 28)

Файл — `routes/workoutRoutes.js`. Функция или участок — `Item route`.

**Original code**

```js
  .put(validateWorkout, replaceWorkout)
  .patch(validateWorkout, patchWorkout)
  .delete(deleteWorkout)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

```

**Missing line**

```js
  .put(validateWorkout, replaceWorkout)
  .patch(validateWorkout, patchWorkout)
  // ???
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

```

**Correct line**

```js
  .delete(deleteWorkout)
```

**Зачем нужна строка** — DELETE вызывает controller удаления.

**Если её удалить** — DELETE по id станет недоступен.

#### 19. Item route (строка 29)

Файл — `routes/workoutRoutes.js`. Функция или участок — `Item route`.

**Original code**

```js
  .patch(validateWorkout, patchWorkout)
  .delete(deleteWorkout)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

export default router;
```

**Missing line**

```js
  .patch(validateWorkout, patchWorkout)
  .delete(deleteWorkout)
  // ???

export default router;
```

**Correct line**

```js
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));
```

**Зачем нужна строка** — Обрабатывает неподдерживаемые HTTP methods известного path.

**Если её удалить** — Вместо 405 и Allow запрос попадёт в notFound с 404.

#### 20. Module scope (строка 31)

Файл — `routes/workoutRoutes.js`. Функция или участок — `Module scope`.

**Original code**

```js
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

export default router;
```

**Missing line**

```js
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

// ???
```

**Correct line**

```js
export default router;
```

**Зачем нужна строка** — Экспортирует настроенный router для app.js.

**Если её удалить** — Импорт router не выполнится.

### controllers/workoutController.js

#### 21. getWorkouts (строка 4)

Файл — `controllers/workoutController.js`. Функция или участок — `getWorkouts`.

**Original code**

```js

export async function getWorkouts(req, res) {
  const result = await service.listWorkouts(req.query);
  return res.status(200).json(result);
}
```

**Missing line**

```js

export async function getWorkouts(req, res) {
  // ???
  return res.status(200).json(result);
}
```

**Correct line**

```js
  const result = await service.listWorkouts(req.query);
```

**Зачем нужна строка** — Передаёт query parameters в service и ждёт результат.

**Если её удалить** — result не определён, JSON list не отправится.

#### 22. getWorkout (строка 9)

Файл — `controllers/workoutController.js`. Функция или участок — `getWorkout`.

**Original code**

```js

export async function getWorkout(req, res) {
  const workout = await service.findWorkout(req.params.id);
  return res.status(200).json(workout);
}
```

**Missing line**

```js

export async function getWorkout(req, res) {
  // ???
  return res.status(200).json(workout);
}
```

**Correct line**

```js
  const workout = await service.findWorkout(req.params.id);
```

**Зачем нужна строка** — Извлекает ID из route parameter и ищет запись.

**Если её удалить** — Потеряется поиск по id, переменная workout будет не определена.

#### 23. createWorkout (строка 14)

Файл — `controllers/workoutController.js`. Функция или участок — `createWorkout`.

**Original code**

```js

export async function createWorkout(req, res) {
  const workout = await service.addWorkout(req.body);
  return res.status(201).json(workout);
}
```

**Missing line**

```js

export async function createWorkout(req, res) {
  // ???
  return res.status(201).json(workout);
}
```

**Correct line**

```js
  const workout = await service.addWorkout(req.body);
```

**Зачем нужна строка** — Отправляет проверенный req.body в service.

**Если её удалить** — Не создаётся запись, workout не определён.

#### 24. createWorkout (строка 15)

Файл — `controllers/workoutController.js`. Функция или участок — `createWorkout`.

**Original code**

```js
export async function createWorkout(req, res) {
  const workout = await service.addWorkout(req.body);
  return res.status(201).json(workout);
}

```

**Missing line**

```js
export async function createWorkout(req, res) {
  const workout = await service.addWorkout(req.body);
  // ???
}

```

**Correct line**

```js
  return res.status(201).json(workout);
```

**Зачем нужна строка** — Возвращает созданную запись и HTTP 201.

**Если её удалить** — Сохранение произойдёт, но клиент будет ждать response.

#### 25. replaceWorkout (строка 19)

Файл — `controllers/workoutController.js`. Функция или участок — `replaceWorkout`.

**Original code**

```js

export async function replaceWorkout(req, res) {
  const workout = await service.updateWorkout(req.params.id, req.body, false);
  return res.status(200).json(workout);
}
```

**Missing line**

```js

export async function replaceWorkout(req, res) {
  // ???
  return res.status(200).json(workout);
}
```

**Correct line**

```js
  const workout = await service.updateWorkout(req.params.id, req.body, false);
```

**Зачем нужна строка** — false указывает на полную замену полей.

**Если её удалить** — PUT не изменит данные и не получит объект для ответа.

#### 26. patchWorkout (строка 24)

Файл — `controllers/workoutController.js`. Функция или участок — `patchWorkout`.

**Original code**

```js

export async function patchWorkout(req, res) {
  const workout = await service.updateWorkout(req.params.id, req.body, true);
  return res.status(200).json(workout);
}
```

**Missing line**

```js

export async function patchWorkout(req, res) {
  // ???
  return res.status(200).json(workout);
}
```

**Correct line**

```js
  const workout = await service.updateWorkout(req.params.id, req.body, true);
```

**Зачем нужна строка** — true указывает на объединение старых и новых полей.

**Если её удалить** — PATCH не выполняется, response не получит запись.

#### 27. deleteWorkout (строка 29)

Файл — `controllers/workoutController.js`. Функция или участок — `deleteWorkout`.

**Original code**

```js

export async function deleteWorkout(req, res) {
  await service.removeWorkout(req.params.id);
  return res.status(204).end();
}
```

**Missing line**

```js

export async function deleteWorkout(req, res) {
  // ???
  return res.status(204).end();
}
```

**Correct line**

```js
  await service.removeWorkout(req.params.id);
```

**Зачем нужна строка** — Ждёт завершения удаления в storage.

**Если её удалить** — Ответ 204 будет ложным, запись останется.

#### 28. deleteWorkout (строка 30)

Файл — `controllers/workoutController.js`. Функция или участок — `deleteWorkout`.

**Original code**

```js
export async function deleteWorkout(req, res) {
  await service.removeWorkout(req.params.id);
  return res.status(204).end();
}

```

**Missing line**

```js
export async function deleteWorkout(req, res) {
  await service.removeWorkout(req.params.id);
  // ???
}

```

**Correct line**

```js
  return res.status(204).end();
```

**Зачем нужна строка** — Отправляет статус 204 с пустым body.

**Если её удалить** — Удаление произойдёт, но HTTP response останется незавершённым.

### services/workoutService.js

#### 29. findIndex (строка 11)

Файл — `services/workoutService.js`. Функция или участок — `findIndex`.

**Original code**

```js

function findIndex(workouts, id) {
  const index = workouts.findIndex(workout => workout.id === id);
  if (index === -1) {
    throw workoutError(404, `Workout with id ${id} not found`);
```

**Missing line**

```js

function findIndex(workouts, id) {
  // ???
  if (index === -1) {
    throw workoutError(404, `Workout with id ${id} not found`);
```

**Correct line**

```js
  const index = workouts.findIndex(workout => workout.id === id);
```

**Зачем нужна строка** — Ищет позицию workout по уникальному id.

**Если её удалить** — index будет undefined, обновление/удаление завершается ошибкой.

#### 30. findIndex (строка 13)

Файл — `services/workoutService.js`. Функция или участок — `findIndex`.

**Original code**

```js
  const index = workouts.findIndex(workout => workout.id === id);
  if (index === -1) {
    throw workoutError(404, `Workout with id ${id} not found`);
  }
  return index;
```

**Missing line**

```js
  const index = workouts.findIndex(workout => workout.id === id);
  if (index === -1) {
    // ???
  }
  return index;
```

**Correct line**

```js
    throw workoutError(404, `Workout with id ${id} not found`);
```

**Зачем нужна строка** — Останавливает операцию, если запись не найдена.

**Если её удалить** — findIndex вернёт -1, DELETE splice(-1, 1) мог бы удалить последнюю тренировку.

#### 31. listWorkouts (строка 23)

Файл — `services/workoutService.js`. Функция или участок — `listWorkouts`.

**Original code**

```js
  // Filter by type, then search the type and notes.
  if (query.type) {
    workouts = workouts.filter(workout => workout.type.toLowerCase() === query.type.toLowerCase());
  }
  if (query.search) {
```

**Missing line**

```js
  // Filter by type, then search the type and notes.
  if (query.type) {
    // ???
  }
  if (query.search) {
```

**Correct line**

```js
    workouts = workouts.filter(workout => workout.type.toLowerCase() === query.type.toLowerCase());
```

**Зачем нужна строка** — Оставляет записи нужного типа без учёта регистра.

**Если её удалить** — type перестанет влиять на результат.

#### 32. listWorkouts (строка 26)

Файл — `services/workoutService.js`. Функция или участок — `listWorkouts`.

**Original code**

```js
  }
  if (query.search) {
    const search = query.search.toLowerCase();
    workouts = workouts.filter(workout =>
      workout.type.toLowerCase().includes(search) ||
```

**Missing line**

```js
  }
  if (query.search) {
    // ???
    workouts = workouts.filter(workout =>
      workout.type.toLowerCase().includes(search) ||
```

**Correct line**

```js
    const search = query.search.toLowerCase();
```

**Зачем нужна строка** — Подготавливает case-insensitive partial search.

**Если её удалить** — Фильтрация по search вызовет ReferenceError.

#### 33. listWorkouts / sort comparator (строка 39)

Файл — `services/workoutService.js`. Функция или участок — `listWorkouts / sort comparator`.

**Original code**

```js
    if (a[sort] === b[sort]) return 0;
    if (order === 'desc') {
      return a[sort] < b[sort] ? 1 : -1;
    }
    return a[sort] > b[sort] ? 1 : -1;
```

**Missing line**

```js
    if (a[sort] === b[sort]) return 0;
    if (order === 'desc') {
      // ???
    }
    return a[sort] > b[sort] ? 1 : -1;
```

**Correct line**

```js
      return a[sort] < b[sort] ? 1 : -1;
```

**Зачем нужна строка** — Возвращает порядок для descending sort.

**Если её удалить** — Сортировка desc будет работать неверно, так как comparator продолжит ascending ветку.

#### 34. listWorkouts (строка 48)

Файл — `services/workoutService.js`. Функция или участок — `listWorkouts`.

**Original code**

```js
  const limit = Number(query.limit || 5);
  const totalItems = workouts.length;
  const start = (page - 1) * limit;
  const end = start + limit;

```

**Missing line**

```js
  const limit = Number(query.limit || 5);
  const totalItems = workouts.length;
  // ???
  const end = start + limit;

```

**Correct line**

```js
  const start = (page - 1) * limit;
```

**Зачем нужна строка** — Вычисляет начальный индекс текущей страницы.

**Если её удалить** — end и slice не смогут вычислить нужный диапазон.

#### 35. listWorkouts (строка 52)

Файл — `services/workoutService.js`. Функция или участок — `listWorkouts`.

**Original code**

```js

  return {
    data: workouts.slice(start, end),
    pagination: {
      page,
```

**Missing line**

```js

  return {
    // ???
    pagination: {
      page,
```

**Correct line**

```js
    data: workouts.slice(start, end),
```

**Зачем нужна строка** — Выбирает элементы только текущей страницы.

**Если её удалить** — В response пропадёт data, frontend не сможет показать строки.

#### 36. listWorkouts (строка 57)

Файл — `services/workoutService.js`. Функция или участок — `listWorkouts`.

**Original code**

```js
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit)
    }
  };
```

**Missing line**

```js
      limit,
      totalItems,
      // ???
    }
  };
```

**Correct line**

```js
      totalPages: Math.ceil(totalItems / limit)
```

**Зачем нужна строка** — Рассчитывает число страниц с округлением вверх.

**Если её удалить** — Frontend потеряет число страниц и переходы станут неправильными.

#### 37. addWorkout / change callback (строка 70)

Файл — `services/workoutService.js`. Функция или участок — `addWorkout / change callback`.

**Original code**

```js
  return changeWorkouts(workouts => {
    const workout = {
      id: randomUUID(),
      type: data.type,
      date: data.date,
```

**Missing line**

```js
  return changeWorkouts(workouts => {
    const workout = {
      // ???
      type: data.type,
      date: data.date,
```

**Correct line**

```js
      id: randomUUID(),
```

**Зачем нужна строка** — Создаёт уникальный id на сервере.

**Если её удалить** — Новые записи не получат ID для GET, PUT, PATCH, DELETE.

#### 38. addWorkout / change callback (строка 77)

Файл — `services/workoutService.js`. Функция или участок — `addWorkout / change callback`.

**Original code**

```js
      notes: data.notes || ''
    };
    workouts.push(workout);
    return workout;
  });
```

**Missing line**

```js
      notes: data.notes || ''
    };
    // ???
    return workout;
  });
```

**Correct line**

```js
    workouts.push(workout);
```

**Зачем нужна строка** — Добавляет новую запись в массив перед сохранением.

**Если её удалить** — API вернёт новый workout, но файл не будет содержать его.

#### 39. updateWorkout / change callback (строка 86)

Файл — `services/workoutService.js`. Функция или участок — `updateWorkout / change callback`.

**Original code**

```js
    const index = findIndex(workouts, id);
    if (partial) {
      workouts[index] = { ...workouts[index], ...data, id };
    } else {
      workouts[index] = { id, ...data, notes: data.notes || '' };
```

**Missing line**

```js
    const index = findIndex(workouts, id);
    if (partial) {
      // ???
    } else {
      workouts[index] = { id, ...data, notes: data.notes || '' };
```

**Correct line**

```js
      workouts[index] = { ...workouts[index], ...data, id };
```

**Зачем нужна строка** — PATCH сохраняет старые поля и заменяет присланные.

**Если её удалить** — PATCH не применит ни одного изменения.

#### 40. updateWorkout / change callback (строка 88)

Файл — `services/workoutService.js`. Функция или участок — `updateWorkout / change callback`.

**Original code**

```js
      workouts[index] = { ...workouts[index], ...data, id };
    } else {
      workouts[index] = { id, ...data, notes: data.notes || '' };
    }
    return workouts[index];
```

**Missing line**

```js
      workouts[index] = { ...workouts[index], ...data, id };
    } else {
      // ???
    }
    return workouts[index];
```

**Correct line**

```js
      workouts[index] = { id, ...data, notes: data.notes || '' };
```

**Зачем нужна строка** — PUT заменяет editable fields целиком, сохраняя ID.

**Если её удалить** — PUT будет возвращать старую запись без изменений.

#### 41. removeWorkout / change callback (строка 97)

Файл — `services/workoutService.js`. Функция или участок — `removeWorkout / change callback`.

**Original code**

```js
  return changeWorkouts(workouts => {
    const index = findIndex(workouts, id);
    workouts.splice(index, 1);
  });
}
```

**Missing line**

```js
  return changeWorkouts(workouts => {
    const index = findIndex(workouts, id);
    // ???
  });
}
```

**Correct line**

```js
    workouts.splice(index, 1);
```

**Зачем нужна строка** — Удаляет одну тренировку по найденному индексу.

**Если её удалить** — Запись останется в JSON даже после 204.

#### 42. calculateStatistics (строка 107)

Файл — `services/workoutService.js`. Функция или участок — `calculateStatistics`.

**Original code**

```js

  for (const workout of workouts) {
    totalDuration += workout.durationMin;
    totalCalories += workout.calories;
  }
```

**Missing line**

```js

  for (const workout of workouts) {
    // ???
    totalCalories += workout.calories;
  }
```

**Correct line**

```js
    totalDuration += workout.durationMin;
```

**Зачем нужна строка** — Суммирует продолжительность тренировок.

**Если её удалить** — totalDuration останется 0.

#### 43. calculateStatistics (строка 108)

Файл — `services/workoutService.js`. Функция или участок — `calculateStatistics`.

**Original code**

```js
  for (const workout of workouts) {
    totalDuration += workout.durationMin;
    totalCalories += workout.calories;
  }

```

**Missing line**

```js
  for (const workout of workouts) {
    totalDuration += workout.durationMin;
    // ???
  }

```

**Correct line**

```js
    totalCalories += workout.calories;
```

**Зачем нужна строка** — Суммирует калории.

**Если её удалить** — totalCalories останется 0.

#### 44. copyWorkout / change callback (строка 126)

Файл — `services/workoutService.js`. Функция или участок — `copyWorkout / change callback`.

**Original code**

```js
    );
    if (duplicate) {
      throw workoutError(409, 'An identical workout already exists on this date');
    }
    const workout = { ...original, id: randomUUID(), date };
```

**Missing line**

```js
    );
    if (duplicate) {
      // ???
    }
    const workout = { ...original, id: randomUUID(), date };
```

**Correct line**

```js
      throw workoutError(409, 'An identical workout already exists on this date');
```

**Зачем нужна строка** — Запрещает идентичный повтор на ту же дату.

**Если её удалить** — Дублирующая тренировка появится в JSON.

#### 45. copyWorkout / change callback (строка 128)

Файл — `services/workoutService.js`. Функция или участок — `copyWorkout / change callback`.

**Original code**

```js
      throw workoutError(409, 'An identical workout already exists on this date');
    }
    const workout = { ...original, id: randomUUID(), date };
    workouts.push(workout);
    return workout;
```

**Missing line**

```js
      throw workoutError(409, 'An identical workout already exists on this date');
    }
    // ???
    workouts.push(workout);
    return workout;
```

**Correct line**

```js
    const workout = { ...original, id: randomUUID(), date };
```

**Зачем нужна строка** — Создаёт копию с новым уникальным ID и заданной датой.

**Если её удалить** — workout будет undefined и сохранение не произойдёт.

### repositories/workoutRepository.js

#### 46. readWorkouts (строка 10)

Файл — `repositories/workoutRepository.js`. Функция или участок — `readWorkouts`.

**Original code**

```js
// Read the stored JSON array. Invalid JSON reaches the error handler.
export async function readWorkouts() {
  const text = await readFile(dataFile, 'utf-8');
  const workouts = JSON.parse(text);
  if (!Array.isArray(workouts)) {
```

**Missing line**

```js
// Read the stored JSON array. Invalid JSON reaches the error handler.
export async function readWorkouts() {
  // ???
  const workouts = JSON.parse(text);
  if (!Array.isArray(workouts)) {
```

**Correct line**

```js
  const text = await readFile(dataFile, 'utf-8');
```

**Зачем нужна строка** — Асинхронно читает файл как строку.

**Если её удалить** — JSON.parse не получит содержимое файла.

#### 47. readWorkouts (строка 11)

Файл — `repositories/workoutRepository.js`. Функция или участок — `readWorkouts`.

**Original code**

```js
export async function readWorkouts() {
  const text = await readFile(dataFile, 'utf-8');
  const workouts = JSON.parse(text);
  if (!Array.isArray(workouts)) {
    throw new Error('Stored workouts must be an array');
```

**Missing line**

```js
export async function readWorkouts() {
  const text = await readFile(dataFile, 'utf-8');
  // ???
  if (!Array.isArray(workouts)) {
    throw new Error('Stored workouts must be an array');
```

**Correct line**

```js
  const workouts = JSON.parse(text);
```

**Зачем нужна строка** — Преобразует JSON string в JavaScript Array.

**Если её удалить** — workouts будет undefined.

#### 48. saveWorkouts (строка 20)

Файл — `repositories/workoutRepository.js`. Функция или участок — `saveWorkouts`.

**Original code**

```js
// Save to a temporary file first so readers always see complete JSON.
async function saveWorkouts(workouts) {
  await writeFile(tempFile, JSON.stringify(workouts, null, 2), 'utf-8');

  // Windows may briefly lock a file in a synchronized folder.
```

**Missing line**

```js
// Save to a temporary file first so readers always see complete JSON.
async function saveWorkouts(workouts) {
  // ???

  // Windows may briefly lock a file in a synchronized folder.
```

**Correct line**

```js
  await writeFile(tempFile, JSON.stringify(workouts, null, 2), 'utf-8');
```

**Зачем нужна строка** — Сериализует изменённый массив и пишет временный JSON.

**Если её удалить** — Новые данные не будут записаны, rename не сможет заменить файл.

#### 49. saveWorkouts (строка 25)

Файл — `repositories/workoutRepository.js`. Функция или участок — `saveWorkouts`.

**Original code**

```js
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      await rename(tempFile, dataFile);
      return;
    } catch (error) {
```

**Missing line**

```js
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      // ???
      return;
    } catch (error) {
```

**Correct line**

```js
      await rename(tempFile, dataFile);
```

**Зачем нужна строка** — Заменяет постоянный JSON целым временным файлом.

**Если её удалить** — Основной файл останется прежним.

#### 50. changeWorkouts / write callback (строка 38)

Файл — `repositories/workoutRepository.js`. Функция или участок — `changeWorkouts / write callback`.

**Original code**

```js
  const write = lastWrite.then(async () => {
    const workouts = await readWorkouts();
    const result = change(workouts);
    await saveWorkouts(workouts);
    return result;
```

**Missing line**

```js
  const write = lastWrite.then(async () => {
    const workouts = await readWorkouts();
    // ???
    await saveWorkouts(workouts);
    return result;
```

**Correct line**

```js
    const result = change(workouts);
```

**Зачем нужна строка** — Выполняет бизнес-изменение массива перед save.

**Если её удалить** — Файл сохранится без изменений, result будет undefined.

#### 51. changeWorkouts / write callback (строка 39)

Файл — `repositories/workoutRepository.js`. Функция или участок — `changeWorkouts / write callback`.

**Original code**

```js
    const workouts = await readWorkouts();
    const result = change(workouts);
    await saveWorkouts(workouts);
    return result;
  });
```

**Missing line**

```js
    const workouts = await readWorkouts();
    const result = change(workouts);
    // ???
    return result;
  });
```

**Correct line**

```js
    await saveWorkouts(workouts);
```

**Зачем нужна строка** — Ждёт успешного асинхронного сохранения перед return.

**Если её удалить** — Данные не сохранятся, CRUD потеряет persistence.

#### 52. changeWorkouts (строка 42)

Файл — `repositories/workoutRepository.js`. Функция или участок — `changeWorkouts`.

**Original code**

```js
    return result;
  });
  lastWrite = write.catch(() => {});
  return write;
}
```

**Missing line**

```js
    return result;
  });
  // ???
  return write;
}
```

**Correct line**

```js
  lastWrite = write.catch(() => {});
```

**Зачем нужна строка** — Включает текущую операцию в очередь и позволяет следующей выполниться после ошибки.

**Если её удалить** — Параллельные изменения смогут потеряться.

### middleware/validation.js

#### 53. validationError (строка 7)

Файл — `middleware/validation.js`. Функция или участок — `validationError`.

**Original code**

```js
function validationError(details) {
  const error = new Error('Validation failed');
  error.status = 400;
  error.details = details;
  return error;
```

**Missing line**

```js
function validationError(details) {
  const error = new Error('Validation failed');
  // ???
  error.details = details;
  return error;
```

**Correct line**

```js
  error.status = 400;
```

**Зачем нужна строка** — Отмечает validation error как Bad Request.

**Если её удалить** — Error handler выберет 500 вместо 400.

#### 54. validDate (строка 16)

Файл — `middleware/validation.js`. Функция или участок — `validDate`.

**Original code**

```js
  const date = new Date(value);
  if (isNaN(date.getTime())) return false;
  return date.toISOString().slice(0, 10) === value;
}

```

**Missing line**

```js
  const date = new Date(value);
  if (isNaN(date.getTime())) return false;
  // ???
}

```

**Correct line**

```js
  return date.toISOString().slice(0, 10) === value;
```

**Зачем нужна строка** — Проверяет, что календарная дата не нормализовалась в другой день.

**Если её удалить** — Функция не вернёт true даже для действительной даты.

#### 55. validateWorkout (строка 35)

Файл — `middleware/validation.js`. Функция или участок — `validateWorkout`.

**Original code**

```js
    for (const field of required) {
      if (!Object.hasOwn(body, field)) {
        details.push({ field, message: 'Field is required' });
      }
    }
```

**Missing line**

```js
    for (const field of required) {
      if (!Object.hasOwn(body, field)) {
        // ???
      }
    }
```

**Correct line**

```js
        details.push({ field, message: 'Field is required' });
```

**Зачем нужна строка** — Сообщает о недостающем обязательном поле POST и PUT.

**Если её удалить** — Объект с пропущенным полем может пройти validation.

#### 56. validateWorkout (строка 42)

Файл — `middleware/validation.js`. Функция или участок — `validateWorkout`.

**Original code**

```js
  for (const field of Object.keys(body)) {
    if (!fields.includes(field)) {
      details.push({ field, message: 'Field is not allowed' });
      continue;
    }
```

**Missing line**

```js
  for (const field of Object.keys(body)) {
    if (!fields.includes(field)) {
      // ???
      continue;
    }
```

**Correct line**

```js
      details.push({ field, message: 'Field is not allowed' });
```

**Зачем нужна строка** — Запрещает id и неизвестные поля.

**Если её удалить** — Защищённое поле перестанет отклоняться middleware.

#### 57. validateWorkout (строка 54)

Файл — `middleware/validation.js`. Функция или участок — `validateWorkout`.

**Original code**

```js
    }
    if (field === 'durationMin' && (!Number.isFinite(value) || value <= 0)) {
      details.push({ field, message: 'Duration must be a positive number' });
    }
    if (field === 'calories' && (!Number.isFinite(value) || value < 0)) {
```

**Missing line**

```js
    }
    if (field === 'durationMin' && (!Number.isFinite(value) || value <= 0)) {
      // ???
    }
    if (field === 'calories' && (!Number.isFinite(value) || value < 0)) {
```

**Correct line**

```js
      details.push({ field, message: 'Duration must be a positive number' });
```

**Зачем нужна строка** — Отклоняет строку, NaN и неположительную продолжительность.

**Если её удалить** — Некорректный durationMin может попасть в JSON.

#### 58. validateWorkout (строка 60)

Файл — `middleware/validation.js`. Функция или участок — `validateWorkout`.

**Original code**

```js
    }
    if (field === 'notes' && typeof value !== 'string') {
      details.push({ field, message: 'Notes must be text' });
    }
  }
```

**Missing line**

```js
    }
    if (field === 'notes' && typeof value !== 'string') {
      // ???
    }
  }
```

**Correct line**

```js
      details.push({ field, message: 'Notes must be text' });
```

**Зачем нужна строка** — Проверяет строковый тип notes.

**Если её удалить** — Notes неправильного типа могут сломать последующий search.

#### 59. validateWorkout (строка 64)

Файл — `middleware/validation.js`. Функция или участок — `validateWorkout`.

**Original code**

```js
  }

  if (details.length > 0) return next(validationError(details));
  return next();
}
```

**Missing line**

```js
  }

  // ???
  return next();
}
```

**Correct line**

```js
  if (details.length > 0) return next(validationError(details));
```

**Зачем нужна строка** — Останавливает неправильный request через centralized error middleware.

**Если её удалить** — Ошибочные данные попадут в controller и service.

#### 60. validateWorkout (строка 65)

Файл — `middleware/validation.js`. Функция или участок — `validateWorkout`.

**Original code**

```js

  if (details.length > 0) return next(validationError(details));
  return next();
}

```

**Missing line**

```js

  if (details.length > 0) return next(validationError(details));
  // ???
}

```

**Correct line**

```js
  return next();
```

**Зачем нужна строка** — Передаёт управление в controller, если проверка завершилась успешно.

**Если её удалить** — Валидный запрос зависнет.

#### 61. validateRepeat (строка 70)

Файл — `middleware/validation.js`. Функция или участок — `validateRepeat`.

**Original code**

```js
export function validateRepeat(req, res, next) {
  if (!isObject(req.body) || Object.keys(req.body).length !== 1 || !validDate(req.body.date)) {
    return next(validationError([{ field: 'date', message: 'Provide only a valid repeat date (YYYY-MM-DD)' }]));
  }
  return next();
```

**Missing line**

```js
export function validateRepeat(req, res, next) {
  if (!isObject(req.body) || Object.keys(req.body).length !== 1 || !validDate(req.body.date)) {
    // ???
  }
  return next();
```

**Correct line**

```js
    return next(validationError([{ field: 'date', message: 'Provide only a valid repeat date (YYYY-MM-DD)' }]));
```

**Зачем нужна строка** — Отклоняет неправильную дату и лишние поля.

**Если её удалить** — Невалидный repeat может дойти до service.

#### 62. validateQuery (строка 98)

Файл — `middleware/validation.js`. Функция или участок — `validateQuery`.

**Original code**

```js
        case 'page':
        case 'limit':
          valid = Number.isSafeInteger(Number(value)) && Number(value) > 0;
          break;
        default:
```

**Missing line**

```js
        case 'page':
        case 'limit':
          // ???
          break;
        default:
```

**Correct line**

```js
          valid = Number.isSafeInteger(Number(value)) && Number(value) > 0;
```

**Зачем нужна строка** — Допускает только положительные целые page и limit.

**Если её удалить** — Невалидные числа перестанут правильно отклоняться.

### middleware/errorHandler.js

#### 63. notFound (строка 3)

Файл — `middleware/errorHandler.js`. Функция или участок — `notFound`.

**Original code**

```js
export function notFound(req, res, next) {
  const error = new Error('Route not found');
  error.status = 404;
  next(error);
}
```

**Missing line**

```js
export function notFound(req, res, next) {
  const error = new Error('Route not found');
  // ???
  next(error);
}
```

**Correct line**

```js
  error.status = 404;
```

**Зачем нужна строка** — Устанавливает Not Found для неизвестного пути.

**Если её удалить** — Неизвестный путь будет считаться unexpected error 500.

#### 64. methodNotAllowed / returned middleware (строка 9)

Файл — `middleware/errorHandler.js`. Функция или участок — `methodNotAllowed / returned middleware`.

**Original code**

```js
export function methodNotAllowed(methods) {
  return function (req, res, next) {
    res.set('Allow', methods);
    const error = new Error('Method not allowed on this endpoint');
    error.status = 405;
```

**Missing line**

```js
export function methodNotAllowed(methods) {
  return function (req, res, next) {
    // ???
    const error = new Error('Method not allowed on this endpoint');
    error.status = 405;
```

**Correct line**

```js
    res.set('Allow', methods);
```

**Зачем нужна строка** — Указывает supported methods в response header.

**Если её удалить** — В ответе 405 пропадёт Allow.

#### 65. errorHandler (строка 18)

Файл — `middleware/errorHandler.js`. Функция или участок — `errorHandler`.

**Original code**

```js
// Every error is returned in the same JSON format.
export function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const names = {
    400: 'Bad Request',
```

**Missing line**

```js
// Every error is returned in the same JSON format.
export function errorHandler(err, req, res, next) {
  // ???
  const names = {
    400: 'Bad Request',
```

**Correct line**

```js
  const status = err.status || 500;
```

**Зачем нужна строка** — Берёт известный статус, иначе 500.

**Если её удалить** — status будет не определён, error handler сломается.

#### 66. errorHandler (строка 29)

Файл — `middleware/errorHandler.js`. Функция или участок — `errorHandler`.

**Original code**

```js
  let message = err.message;
  if (status >= 500) {
    console.error(err);
    message = 'An unexpected server error occurred';
  }
```

**Missing line**

```js
  let message = err.message;
  if (status >= 500) {
    // ???
    message = 'An unexpected server error occurred';
  }
```

**Correct line**

```js
    console.error(err);
```

**Зачем нужна строка** — Пишет подробности неожиданной ошибки в terminal.

**Если её удалить** — Преподаватель не увидит диагностику invalid stored JSON.

#### 67. errorHandler (строка 42)

Файл — `middleware/errorHandler.js`. Функция или участок — `errorHandler`.

**Original code**

```js
    result.details = err.details;
  }
  return res.status(status).json(result);
}
```

**Missing line**

```js
    result.details = err.details;
  }
  // ???
}
```

**Correct line**

```js
  return res.status(status).json(result);
```

**Зачем нужна строка** — Отправляет общую структуру JSON error.

**Если её удалить** — Клиент не получит error response.

### middleware/logger.js

#### 68. requestLogger (строка 8)

Файл — `middleware/logger.js`. Функция или участок — `requestLogger`.

**Original code**

```js

export function requestLogger(req, res, next) {
  req.requestId = randomUUID();
  const start = Date.now();

```

**Missing line**

```js

export function requestLogger(req, res, next) {
  // ???
  const start = Date.now();

```

**Correct line**

```js
  req.requestId = randomUUID();
```

**Зачем нужна строка** — Универсальный ID связывает ошибку с логом.

**Если её удалить** — Ошибки и log lines потеряют request ID.

#### 69. requestLogger / finish callback (строка 12)

Файл — `middleware/logger.js`. Функция или участок — `requestLogger / finish callback`.

**Original code**

```js

  res.on('finish', async () => {
    const time = Date.now() - start;
    const line = `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${time}ms ${req.requestId}`;
    console.log(line);
```

**Missing line**

```js

  res.on('finish', async () => {
    // ???
    const line = `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${time}ms ${req.requestId}`;
    console.log(line);
```

**Correct line**

```js
    const time = Date.now() - start;
```

**Зачем нужна строка** — Вычисляет длительность request.

**Если её удалить** — Строка лога не сформируется, time будет undefined.

#### 70. requestLogger / finish callback (строка 17)

Файл — `middleware/logger.js`. Функция или участок — `requestLogger / finish callback`.

**Original code**

```js
    try {
      await mkdir(logFolder, { recursive: true });
      await appendFile(logFile, line + '\n');
    } catch (error) {
      console.error('Log error:', error.message);
```

**Missing line**

```js
    try {
      await mkdir(logFolder, { recursive: true });
      // ???
    } catch (error) {
      console.error('Log error:', error.message);
```

**Correct line**

```js
      await appendFile(logFile, line + '\n');
```

**Зачем нужна строка** — Асинхронно добавляет лог в файл.

**Если её удалить** — Log будет только в terminal.

#### 71. requestLogger (строка 22)

Файл — `middleware/logger.js`. Функция или участок — `requestLogger`.

**Original code**

```js
    }
  });
  next();
}
```

**Missing line**

```js
    }
  });
  // ???
}
```

**Correct line**

```js
  next();
```

**Зачем нужна строка** — Продолжает chain middleware.

**Если её удалить** — Ни один route не получит request.

### public/app.js

#### 72. request (строка 24)

Файл — `public/app.js`. Функция или участок — `request`.

**Original code**

```js
// Fetch the JSON response and display server errors through catch blocks.
async function request(url, options = {}) {
  const response = await fetch(url, options);
  if (response.status === 204) return;
  const data = await response.json();
```

**Missing line**

```js
// Fetch the JSON response and display server errors through catch blocks.
async function request(url, options = {}) {
  // ???
  if (response.status === 204) return;
  const data = await response.json();
```

**Correct line**

```js
  const response = await fetch(url, options);
```

**Зачем нужна строка** — Отправляет HTTP request из браузера и ждёт response.

**Если её удалить** — Все операции через request перестанут работать.

#### 73. request (строка 25)

Файл — `public/app.js`. Функция или участок — `request`.

**Original code**

```js
async function request(url, options = {}) {
  const response = await fetch(url, options);
  if (response.status === 204) return;
  const data = await response.json();
  if (!response.ok) {
```

**Missing line**

```js
async function request(url, options = {}) {
  const response = await fetch(url, options);
  // ???
  const data = await response.json();
  if (!response.ok) {
```

**Correct line**

```js
  if (response.status === 204) return;
```

**Зачем нужна строка** — После успешного DELETE избегает JSON.parse пустого body.

**Если её удалить** — DELETE сохранится, но frontend покажет parsing error.

#### 74. request (строка 26)

Файл — `public/app.js`. Функция или участок — `request`.

**Original code**

```js
  const response = await fetch(url, options);
  if (response.status === 204) return;
  const data = await response.json();
  if (!response.ok) {
    let text = data.message;
```

**Missing line**

```js
  const response = await fetch(url, options);
  if (response.status === 204) return;
  // ???
  if (!response.ok) {
    let text = data.message;
```

**Correct line**

```js
  const data = await response.json();
```

**Зачем нужна строка** — Получает объект ответа API.

**Если её удалить** — data будет undefined, история и ошибки не отобразятся.

#### 75. request (строка 32)

Файл — `public/app.js`. Функция или участок — `request`.

**Original code**

```js
      text = data.details.map(detail => detail.field + ': ' + detail.message).join('. ');
    }
    throw new Error(text);
  }
  return data;
```

**Missing line**

```js
      text = data.details.map(detail => detail.field + ': ' + detail.message).join('. ');
    }
    // ???
  }
  return data;
```

**Correct line**

```js
    throw new Error(text);
```

**Зачем нужна строка** — Направляет API response error в catch вызывающей функции.

**Если её удалить** — Неуспешный запрос будет принят как успешный.

#### 76. loadWorkouts (строка 49)

Файл — `public/app.js`. Функция или участок — `loadWorkouts`.

**Original code**

```js
      limit: limit.value
    });
    let result = await request('/api/workouts?' + query.toString());

    if (page > result.pagination.totalPages && page > 1) {
```

**Missing line**

```js
      limit: limit.value
    });
    // ???

    if (page > result.pagination.totalPages && page > 1) {
```

**Correct line**

```js
    let result = await request('/api/workouts?' + query.toString());
```

**Зачем нужна строка** — Отправляет search, filter, sort, page, limit в API.

**Если её удалить** — Результаты списка не загрузятся.

#### 77. loadWorkouts (строка 57)

Файл — `public/app.js`. Функция или участок — `loadWorkouts`.

**Original code**

```js
    }

    renderWorkouts(result.data);
    document.getElementById('page-info').textContent =
      `Page ${page} of ${Math.max(1, result.pagination.totalPages)} · ${result.pagination.totalItems} workouts`;
```

**Missing line**

```js
    }

    // ???
    document.getElementById('page-info').textContent =
      `Page ${page} of ${Math.max(1, result.pagination.totalPages)} · ${result.pagination.totalItems} workouts`;
```

**Correct line**

```js
    renderWorkouts(result.data);
```

**Зачем нужна строка** — Передаёт текущую страницу в DOM renderer.

**Если её удалить** — Таблица не будет обновлена.

#### 78. renderWorkouts (строка 73)

Файл — `public/app.js`. Функция или участок — `renderWorkouts`.

**Original code**

```js

function renderWorkouts(workouts) {
  list.textContent = '';

  for (const workout of workouts) {
```

**Missing line**

```js

function renderWorkouts(workouts) {
  // ???

  for (const workout of workouts) {
```

**Correct line**

```js
  list.textContent = '';
```

**Зачем нужна строка** — Очищает старые rows перед перерисовкой.

**Если её удалить** — При reload строки начнут дублироваться.

#### 79. renderWorkouts (строка 82)

Файл — `public/app.js`. Функция или участок — `renderWorkouts`.

**Original code**

```js
    for (const value of values) {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.appendChild(cell);
    }
```

**Missing line**

```js
    for (const value of values) {
      const cell = document.createElement('td');
      // ???
      row.appendChild(cell);
    }
```

**Correct line**

```js
      cell.textContent = value;
```

**Зачем нужна строка** — Безопасно вставляет text из записи в cell.

**Если её удалить** — Ячейки будут пустыми. innerHTML здесь может обработать user text как HTML.

#### 80. renderWorkouts (строка 91)

Файл — `public/app.js`. Функция или участок — `renderWorkouts`.

**Original code**

```js
    addButton(actions, 'Delete', () => deleteWorkout(workout.id));
    row.appendChild(actions);
    list.appendChild(row);
  }
}
```

**Missing line**

```js
    addButton(actions, 'Delete', () => deleteWorkout(workout.id));
    row.appendChild(actions);
    // ???
  }
}
```

**Correct line**

```js
    list.appendChild(row);
```

**Зачем нужна строка** — Добавляет созданную строку в tbody.

**Если её удалить** — Таблица останется пустой.

#### 81. addButton (строка 99)

Файл — `public/app.js`. Функция или участок — `addButton`.

**Original code**

```js
  button.type = 'button';
  button.textContent = text;
  button.addEventListener('click', action);
  parent.appendChild(button);
}
```

**Missing line**

```js
  button.type = 'button';
  button.textContent = text;
  // ???
  parent.appendChild(button);
}
```

**Correct line**

```js
  button.addEventListener('click', action);
```

**Зачем нужна строка** — Привязывает callback к click кнопки.

**Если её удалить** — View/Edit/Delete будут видимыми, но неработающими.

#### 82. loadStatistics (строка 105)

Файл — `public/app.js`. Функция или участок — `loadStatistics`.

**Original code**

```js
async function loadStatistics() {
  const stats = await request('/api/workouts/stats');
  document.getElementById('total-workouts').textContent = stats.totalWorkouts;
  document.getElementById('total-duration').textContent = stats.totalDuration;
  document.getElementById('total-calories').textContent = stats.totalCalories;
```

**Missing line**

```js
async function loadStatistics() {
  const stats = await request('/api/workouts/stats');
  // ???
  document.getElementById('total-duration').textContent = stats.totalDuration;
  document.getElementById('total-calories').textContent = stats.totalCalories;
```

**Correct line**

```js
  document.getElementById('total-workouts').textContent = stats.totalWorkouts;
```

**Зачем нужна строка** — Выводит актуальное число записей.

**Если её удалить** — Счётчик не обновится при CRUD.

#### 83. startEditing (строка 121)

Файл — `public/app.js`. Функция или участок — `startEditing`.

**Original code**

```js
  try {
    const workout = await request('/api/workouts/' + id);
    editingId = id;
    document.getElementById('type').value = workout.type;
    document.getElementById('date').value = workout.date;
```

**Missing line**

```js
  try {
    const workout = await request('/api/workouts/' + id);
    // ???
    document.getElementById('type').value = workout.type;
    document.getElementById('date').value = workout.date;
```

**Correct line**

```js
    editingId = id;
```

**Зачем нужна строка** — Переводит форму в режим PUT для текущей записи.

**Если её удалить** — Submit создаст новый workout вместо изменения существующего.

#### 84. saveWorkout (строка 137)

Файл — `public/app.js`. Функция или участок — `saveWorkout`.

**Original code**

```js

async function saveWorkout(event) {
  event.preventDefault();
  const data = {
    type: document.getElementById('type').value,
```

**Missing line**

```js

async function saveWorkout(event) {
  // ???
  const data = {
    type: document.getElementById('type').value,
```

**Correct line**

```js
  event.preventDefault();
```

**Зачем нужна строка** — Останавливает стандартную отправку HTML form.

**Если её удалить** — Браузер может перезагрузить страницу и прервать fetch.

#### 85. saveWorkout (строка 141)

Файл — `public/app.js`. Функция или участок — `saveWorkout`.

**Original code**

```js
    type: document.getElementById('type').value,
    date: document.getElementById('date').value,
    durationMin: Number(document.getElementById('durationMin').value),
    calories: Number(document.getElementById('calories').value),
    notes: document.getElementById('notes').value
```

**Missing line**

```js
    type: document.getElementById('type').value,
    date: document.getElementById('date').value,
    // ???
    calories: Number(document.getElementById('calories').value),
    notes: document.getElementById('notes').value
```

**Correct line**

```js
    durationMin: Number(document.getElementById('durationMin').value),
```

**Зачем нужна строка** — Преобразует String из input в Number.

**Если её удалить** — Поле пропадёт и validation отклонит POST/PUT.

#### 86. saveWorkout (строка 151)

Файл — `public/app.js`. Функция или участок — `saveWorkout`.

**Original code**

```js
  if (editingId) {
    url += '/' + editingId;
    method = 'PUT';
    success = 'Workout updated.';
  }
```

**Missing line**

```js
  if (editingId) {
    url += '/' + editingId;
    // ???
    success = 'Workout updated.';
  }
```

**Correct line**

```js
    method = 'PUT';
```

**Зачем нужна строка** — Выбирает правильный method для редактирования.

**Если её удалить** — Сохранение пошлёт POST на /:id и получит 405.

#### 87. saveWorkout (строка 159)

Файл — `public/app.js`. Функция или участок — `saveWorkout`.

**Original code**

```js
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    resetForm();
```

**Missing line**

```js
      method,
      headers: { 'Content-Type': 'application/json' },
      // ???
    });
    resetForm();
```

**Correct line**

```js
      body: JSON.stringify(data)
```

**Зачем нужна строка** — Сериализует object перед fetch.

**Если её удалить** — API не получит body тренировки.

#### 88. deleteWorkout (строка 170)

Файл — `public/app.js`. Функция или участок — `deleteWorkout`.

**Original code**

```js

async function deleteWorkout(id) {
  if (!confirm('Delete this workout?')) return;

  try {
```

**Missing line**

```js

async function deleteWorkout(id) {
  // ???

  try {
```

**Correct line**

```js
  if (!confirm('Delete this workout?')) return;
```

**Зачем нужна строка** — Просит подтверждение и останавливает при Cancel.

**Если её удалить** — Удаление выполнится сразу после click.

#### 89. deleteWorkout (строка 173)

Файл — `public/app.js`. Функция или участок — `deleteWorkout`.

**Original code**

```js

  try {
    await request('/api/workouts/' + id, { method: 'DELETE' });
    if (editingId === id) resetForm();
    if (selectedId === id) closeDetails();
```

**Missing line**

```js

  try {
    // ???
    if (editingId === id) resetForm();
    if (selectedId === id) closeDetails();
```

**Correct line**

```js
    await request('/api/workouts/' + id, { method: 'DELETE' });
```

**Зачем нужна строка** — Отправляет DELETE нужной записи.

**Если её удалить** — Frontend покажет успех без реального удаления.

#### 90. viewWorkout (строка 185)

Файл — `public/app.js`. Функция или участок — `viewWorkout`.

**Original code**

```js
  try {
    const workout = await request('/api/workouts/' + id);
    selectedId = id;
    document.getElementById('details').textContent =
      `${workout.date} | ${workout.type} | ${workout.durationMin} min | ${workout.calories} calories | ${workout.notes}`;
```

**Missing line**

```js
  try {
    const workout = await request('/api/workouts/' + id);
    // ???
    document.getElementById('details').textContent =
      `${workout.date} | ${workout.type} | ${workout.durationMin} min | ${workout.calories} calories | ${workout.notes}`;
```

**Correct line**

```js
    selectedId = id;
```

**Зачем нужна строка** — Запоминает открытую запись для Repeat.

**Если её удалить** — Button Repeat не сможет определить исходный workout.

#### 91. repeatWorkout (строка 208)

Файл — `public/app.js`. Функция или участок — `repeatWorkout`.

**Original code**

```js
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date })
    });
    closeDetails();
```

**Missing line**

```js
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // ???
    });
    closeDetails();
```

**Correct line**

```js
      body: JSON.stringify({ date })
```

**Зачем нужна строка** — Передаёт новую дату бизнес-операции.

**Если её удалить** — Validation не получит поле date, вернёт 400.

#### 92. refresh (строка 220)

Файл — `public/app.js`. Функция или участок — `refresh`.

**Original code**

```js
async function refresh(success) {
  try {
    await loadStatistics();
    await loadWorkouts();
    if (success && !message.classList.contains('error')) showMessage(success);
```

**Missing line**

```js
async function refresh(success) {
  try {
    // ???
    await loadWorkouts();
    if (success && !message.classList.contains('error')) showMessage(success);
```

**Correct line**

```js
    await loadStatistics();
```

**Зачем нужна строка** — Обновляет totals после CRUD.

**Если её удалить** — Таблица изменится, статистика останется старой.

#### 93. resetPage (строка 229)

Файл — `public/app.js`. Функция или участок — `resetPage`.

**Original code**

```js

function resetPage() {
  page = 1;
  loadWorkouts();
}
```

**Missing line**

```js

function resetPage() {
  // ???
  loadWorkouts();
}
```

**Correct line**

```js
  page = 1;
```

**Зачем нужна строка** — Сбрасывает страницу при новом search/filter/sort.

**Если её удалить** — Новый результат может открыться на старой странице.

#### 94. Module scope (строка 245)

Файл — `public/app.js`. Функция или участок — `Module scope`.

**Original code**

```js
}

form.addEventListener('submit', saveWorkout);
document.getElementById('cancel').addEventListener('click', resetForm);
document.getElementById('close-details').addEventListener('click', closeDetails);
```

**Missing line**

```js
}

// ???
document.getElementById('cancel').addEventListener('click', resetForm);
document.getElementById('close-details').addEventListener('click', closeDetails);
```

**Correct line**

```js
form.addEventListener('submit', saveWorkout);
```

**Зачем нужна строка** — Регистрирует submit handler формы.

**Если её удалить** — Форма не выполнит нужный fetch.

#### 95. Module scope (строка 250)

Файл — `public/app.js`. Функция или участок — `Module scope`.

**Original code**

```js
document.getElementById('repeat').addEventListener('click', repeatWorkout);
search.addEventListener('change', resetPage);
filter.addEventListener('change', resetPage);
sort.addEventListener('change', resetPage);
order.addEventListener('change', resetPage);
```

**Missing line**

```js
document.getElementById('repeat').addEventListener('click', repeatWorkout);
search.addEventListener('change', resetPage);
// ???
sort.addEventListener('change', resetPage);
order.addEventListener('change', resetPage);
```

**Correct line**

```js
filter.addEventListener('change', resetPage);
```

**Зачем нужна строка** — Связывает выбор типа с загрузкой новых данных.

**Если её удалить** — Изменение filter не обновит таблицу.

#### 96. Module scope (строка 257)

Файл — `public/app.js`. Функция или участок — `Module scope`.

**Original code**

```js
next.addEventListener('click', nextPage);

refresh();
```

**Missing line**

```js
next.addEventListener('click', nextPage);

// ???
```

**Correct line**

```js
refresh();
```

**Зачем нужна строка** — Запускает начальную загрузку истории и статистики.

**Если её удалить** — При открытии dashboard таблица и totals будут пустыми.

## Самостоятельные упражнения

Выполни все задания на бумаге или в копии проекта. Для каждого восстанови строку, назови layer, вход, результат и HTTP status при возможной ошибке. Ответы находятся после списка.

### A. app.js, строка 17

```js
app.use(express.static(publicFolder));
app.use('/api/workouts', workoutRoutes);
// ???
app.use(errorHandler);

```

### B. routes/workoutRoutes.js, строка 21

```js

router.route('/:id/repeat')
  // ???
  .all(methodNotAllowed('POST'));

```

### C. controllers/workoutController.js, строка 5

```js
export async function getWorkouts(req, res) {
  const result = await service.listWorkouts(req.query);
  // ???
}

```

### D. services/workoutService.js, строка 49

```js
  const totalItems = workouts.length;
  const start = (page - 1) * limit;
  // ???

  return {
```

### E. services/workoutService.js, строка 47

```js
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 5);
  // ???
  const start = (page - 1) * limit;
  const end = start + limit;
```

### F. services/workoutService.js, строка 111

```js
  }

  // ???
}

```

### G. repositories/workoutRepository.js, строка 29

```js
    } catch (error) {
      if (error.code !== 'EPERM' || attempt === 5) throw error;
      // ???
    }
  }
```

### H. middleware/validation.js, строка 57

```js
    }
    if (field === 'calories' && (!Number.isFinite(value) || value < 0)) {
      // ???
    }
    if (field === 'notes' && typeof value !== 'string') {
```

### I. middleware/errorHandler.js, строка 40

```js
  if (err.details) {
    result.error = 'Validation failed';
    // ???
  }
  return res.status(status).json(result);
```

### J. middleware/logger.js, строка 16

```js
    console.log(line);
    try {
      // ???
      await appendFile(logFile, line + '\n');
    } catch (error) {
```

### K. public/app.js, строка 53

```js
    if (page > result.pagination.totalPages && page > 1) {
      page = Math.max(1, result.pagination.totalPages);
      // ???
      result = await request('/api/workouts?' + query.toString());
    }
```

### L. public/app.js, строка 189

```js
      `${workout.date} | ${workout.type} | ${workout.durationMin} min | ${workout.calories} calories | ${workout.notes}`;
    document.getElementById('repeat-date').value = workout.date;
    // ???
    detailsPanel.scrollIntoView({ block: 'nearest' });
  } catch (error) {
```

### M. public/app.js, строка 248

```js
document.getElementById('cancel').addEventListener('click', resetForm);
document.getElementById('close-details').addEventListener('click', closeDetails);
// ???
search.addEventListener('change', resetPage);
filter.addEventListener('change', resetPage);
```

## Ответы на самостоятельные упражнения

### A

```js
app.use(notFound);
```

Регистрирует последнюю обычную middleware для неизвестных URL.

### B

```js
  .post(validateRepeat, repeatWorkout)
```

Связь между business operation, validation и controller.

### C

```js
  return res.status(200).json(result);
```

Возвращает клиенту список с HTTP 200.

### D

```js
  const end = start + limit;
```

Конечный индекс slice.

### E

```js
  const totalItems = workouts.length;
```

Считает совпадения до pagination.

### F

```js
  return { totalWorkouts: workouts.length, totalDuration, totalCalories };
```

Возвращает количество и суммы.

### G

```js
      await setTimeout(50);
```

Даёт Windows время освободить файл перед retry.

### H

```js
      details.push({ field, message: 'Calories must be zero or more' });
```

Отклоняет отрицательное или нечисловое значение.

### I

```js
    result.details = err.details;
```

Добавляет список нарушений validation.

### J

```js
      await mkdir(logFolder, { recursive: true });
```

Готовит папку logs перед appendFile.

### K

```js
      query.set('page', page);
```

Исправляет URL параметр, если предыдущая страница исчезла.

### L

```js
    detailsPanel.hidden = false;
```

Показывает секцию details после GET.

### M

```js
document.getElementById('repeat').addEventListener('click', repeatWorkout);
```

Запускает repeatWorkout при click.

## Практика с изменением поведения

1. Поменяй default limit с 5 на 10 в service и объясни, почему только изменение select во frontend не меняет default API.
2. Добавь сортировку по type в обоих направлениях. Найди список разрешённых полей в validateQuery, затем добавь option в index.html. Проверь comparator.
3. Временно измени сообщение при отсутствии записи и проверь, что status остаётся 404.
4. Временно удали одну строку из calculateStatistics, проверь результат, восстанови её.
5. Отправь PATCH с одним полем, затем PUT с одним полем. Объясни, почему PATCH успешен, а PUT возвращает 400.

После выполнения верни исходные настройки. Проверь npm start, открой localhost:3000, попробуй CRUD и открой logs/requests.log.
