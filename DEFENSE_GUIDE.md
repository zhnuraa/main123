# Подготовка к защите Workout Logger

**Nurassyl Zhumagul, IT-2501 · Assignment 2**

## 1. О чём проект

Workout Logger хранит тренировки: `id`, `type`, `date`, `durationMin`, `calories`, `notes`. В JSON находится 20 начальных записей, включая 11 записей из Assignment 1.

Пользователь может просматривать историю и детали, добавлять, редактировать, удалять и повторять тренировку на другую дату. Поиск работает по типу и заметкам. В интерфейсе можно фильтровать по типу, сортировать по дате, продолжительности и калориям, менять страницу. Статистика показывает количество тренировок, суммарные минуты и калории за всю историю.

Команды запуска:

```bash
npm install
npm start
npm run dev
```

По умолчанию приложение доступно на http://localhost:3000. `npm start` запускает `server.js`. `npm run dev` дополнительно следит за изменениями файлов через Node.js watch mode.

## 2. Архитектура и путь запроса

```text
Browser / public/app.js
    ↓ fetch() — HTTP request
app.js — Express application
    ↓ requestLogger → express.json()
routes/workoutRoutes.js
    ↓ validation middleware (если нужна)
controllers/workoutController.js
    ↓
services/workoutService.js
    ↓
repositories/workoutRepository.js
    ↓
data/workouts.json
    ↑
Repository → Service → Controller → HTTP response
    ↑ response.json() → DOM
Browser
```

Если возникает ошибка, Express передаёт её в `errorHandler`. После отправки любого ответа выполняется обработчик события `finish` из `requestLogger`, который пишет лог.

| Layer | Ответственность |
| --- | --- |
| server | Запускает HTTP server |
| app | Настраивает Express application и порядок middleware |
| routes | Выбирает controller по HTTP method и URL |
| controllers | Получают данные HTTP request, вызывают service, отправляют HTTP response |
| services | Работают с тренировками и бизнес-правилами |
| repositories | Асинхронно читают и сохраняют JSON |
| middleware | Логирование, validation, обработка HTTP errors |
| public | HTML, CSS, fetch и DOM |

Express упростил прежний проект тремя способами. `express.Router()` заменил длинные проверки URL и метода. `express.json()` заменил ручной сбор chunks и `JSON.parse()` для HTTP body. `express.static()` заменил отдельные обработчики CSS и JavaScript. Кроме того, `res.status().json()` формирует ответ и нужные заголовки.

## 3. server.js

Точка входа приложения. Импортирует `app` из `./app.js`. Для запуска достаточно вызвать:

```js
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
```

- `app.listen(PORT, callback)` принимает номер порта и функцию, вызываемую после запуска. Возвращает HTTP Server. Callback выводит сообщение, явного return нет.
- Файл вызывается npm scripts. Его функции другими модулями не импортируются.
- Если удалить `app.listen(...)`, приложение настроено, но порт никто не слушает. Восстанови весь вызов из примера. Если убрать `|| 3000`, не будет задан предусмотренный порт по умолчанию.

## 4. app.js

Здесь собирается Express application. Импортируются `express`, `fileURLToPath` из `node:url`, `workoutRoutes`, `requestLogger`, `notFound`, `errorHandler`.

- `express()` создаёт application. Экспорт `export default app;` позволяет импортировать его в server.js.
- `fileURLToPath(new URL('./public/', import.meta.url))` превращает путь относительно app.js в абсолютный путь. Это нужно для static и sendFile.
- `app.use(requestLogger)` регистрирует логирование перед остальными обработчиками.
- `app.use(express.json())` разбирает JSON body. Даёт `req.body` и отправляет ошибку при неправильном JSON.
- Callback `(req, res)` в `app.get('/')` отправляет index.html через `res.sendFile('index.html', { root: publicFolder });`. Принимает HTTP request и response, отправляет HTML без явного return.
- `app.use(express.static(publicFolder))` отдаёт style.css и frontend app.js.
- `app.use('/api/workouts', workoutRoutes)` подключает router по общему префиксу.
- `app.use(notFound)` регистрируется после известных маршрутов.
- `app.use(errorHandler)` должен стоять последним и иметь четыре параметра.

Если удалить `app.use(express.json());`, POST, PUT и PATCH потеряют разобранный body. Восстанови эту строку перед routes. Если убрать static, HTML открывается, но CSS и JS недоступны. Восстанови `app.use(express.static(publicFolder));`.

## 5. routes/workoutRoutes.js

Импортирует `Router` из express, восемь named controller functions, `validateWorkout`, `validateQuery`, `validateRepeat` из validation.js и `methodNotAllowed` из errorHandler.js.

`const router = Router();` создаёт router, который экспортируется `export default router;`. app.js подключает его по /api/workouts.

| Router path | Method | Middleware | Controller |
| --- | --- | --- | --- |
| / | GET | validateQuery | getWorkouts |
| / | POST | validateWorkout | createWorkout |
| /stats | GET | — | getStatistics |
| /:id/repeat | POST | validateRepeat | repeatWorkout |
| /:id | GET | — | getWorkout |
| /:id | PUT | validateWorkout | replaceWorkout |
| /:id | PATCH | validateWorkout | patchWorkout |
| /:id | DELETE | — | deleteWorkout |

`router.route(path)` возвращает объект Route. Методы `.get()`, `.post()`, `.put()`, `.patch()`, `.delete()` регистрируют функции. `.all(methodNotAllowed(...))` возвращает 405 при неподдерживаемом методе. Сам routes-файл не выполняет CRUD и не имеет собственных named functions.

`/stats` ставится перед `/:id`, иначе строка stats могла бы восприниматься как ID. Если удалить `.patch(validateWorkout, patchWorkout)`, PATCH будет возвращать 405. Если убрать validateWorkout из этой строки, проверка PATCH исчезнет. Восстанови строку целиком.

## 6. controllers/workoutController.js

Импортирует все exports из workoutService.js в объект `service`. Каждая функция принимает `req, res`, вызывается из workoutRoutes.js и является async. Return возвращает Express response, а промис service содержит данные или ошибку. Express 5 автоматически передаёт rejected promise в errorHandler.

| Функция | Что читает из req | Вызов service | Ответ |
| --- | --- | --- | --- |
| getWorkouts | req.query | listWorkouts(query) | 200, data и pagination |
| getWorkout | req.params.id | findWorkout(id) | 200, workout |
| createWorkout | req.body | addWorkout(data) | 201, новый workout |
| replaceWorkout | req.params.id, req.body | updateWorkout(id, data, false) | 200, обновлённый workout |
| patchWorkout | req.params.id, req.body | updateWorkout(id, data, true) | 200, обновлённый workout |
| deleteWorkout | req.params.id | removeWorkout(id) | 204, пустой body |
| getStatistics | без параметров запроса | calculateStatistics() | 200, totals |
| repeatWorkout | req.params.id, req.body.date | copyWorkout(id, date) | 201, копия workout |

Пример:

```js
export async function patchWorkout(req, res) {
  const workout = await service.updateWorkout(req.params.id, req.body, true);
  return res.status(200).json(workout);
}
```

Если удалить `await`, в response будет Promise вместо готовой записи. Если изменить true на false, PATCH станет полной заменой. Восстанови вызов выше. Для DELETE обязательно `return res.status(204).end();`, иначе клиент может ожидать ответ или получить неправильный status.

## 7. services/workoutService.js

Импорты: `randomUUID` из `node:crypto`, `readWorkouts` и `changeWorkouts` из workoutRepository.js. Service знает поля тренировки и правила. HTTP-объекты req и res здесь отсутствуют.

### Внутренние функции

| Функция | Parameters | Return | Кто вызывает |
| --- | --- | --- | --- |
| workoutError | status, message | Error с message и status | findIndex, copyWorkout |
| findIndex | workouts (Array), id (String) | Индекс записи или throw 404 | findWorkout, updateWorkout, removeWorkout, copyWorkout |

`findIndex()` из Array возвращает -1, если совпадения нет. Условие `if (index === -1)` нужно, чтобы остановить операцию. Если удалить throw, update/delete могут работать с неверной позицией. Восстанови:

```js
throw workoutError(404, `Workout with id ${id} not found`);
```

### Exported functions

| Функция | Parameters | Promise return | Где используется |
| --- | --- | --- | --- |
| listWorkouts | query (Object) | { data, pagination } | getWorkouts |
| findWorkout | id (String) | workout | getWorkout |
| addWorkout | data (Object) | новый workout | createWorkout |
| updateWorkout | id, data, partial (Boolean) | обновлённый workout | replaceWorkout, patchWorkout |
| removeWorkout | id | undefined после сохранения | deleteWorkout |
| calculateStatistics | нет | { totalWorkouts, totalDuration, totalCalories } | getStatistics |
| copyWorkout | id, date (String) | новая копия workout | repeatWorkout |

### listWorkouts: поиск, фильтр, сортировка, страницы

1. `await readWorkouts()` получает весь массив.
2. Если задан query.type, filter оставляет совпадения типа без учёта регистра.
3. Если задан query.search, `toLowerCase()` переводит строку в нижний регистр. `includes(search)` ищет часть строки в type или notes.
4. `sort` задаёт поле date, durationMin или calories. `order` задаёт asc или desc. Comparator в `workouts.sort((a, b) => {...})` получает две записи и возвращает отрицательное число, ноль или положительное число. В зависимости от этого Array.sort меняет порядок.
5. `Number(query.page || 1)` и `Number(query.limit || 5)` определяют номер страницы и размер. Сначала считаем totalItems, затем slice.

```js
const start = (page - 1) * limit;
const end = start + limit;
```

Например, page=2, limit=5 означает start=5, end=10. `slice(start, end)` возвращает индексы 5–9. `Math.ceil(totalItems / limit)` округляет число страниц вверх. Если убрать `data: workouts.slice(start, end)`, API не сможет вернуть нужный фрагмент. Если результатов нет, data будет [] и totalPages будет 0.

Удаление `const search = query.search.toLowerCase();` лишит comparator поискового значения. Восстанови эту строку в if-блоке поиска. Если удалить фильтрацию, type не будет влиять на результаты.

### addWorkout, updateWorkout, removeWorkout

Каждая операция использует `changeWorkouts(workouts => { ... })`. Repository читает массив, передаёт его callback, сохраняет и возвращает результат callback.

- addWorkout: callback принимает workouts, создаёт новый объект и возвращает его. `id: randomUUID(),` создаёт ID на сервере. `workouts.push(workout);` добавляет запись в массив.
- updateWorkout: callback находит индекс. При partial=true spread копирует старые поля и поверх них добавляет data. При partial=false формируется полный объект с данным id, а notes по умолчанию пустые. Callback возвращает workouts[index].
- removeWorkout: callback находит индекс и вызывает `workouts.splice(index, 1);`. Явный return отсутствует. Удаляется ровно одна запись.

```js
workouts[index] = { ...workouts[index], ...data, id };
```

Если убрать старый объект из spread, PATCH потеряет обязательные поля. Если убрать `workouts.push(workout);` из addWorkout, новый объект будет возвращён клиенту, но его не будет в JSON. В случае удаления splice ответ 204 придёт без фактического удаления.

### calculateStatistics

Читает данные, запускает обычный for-of. `totalDuration += workout.durationMin;` и `totalCalories += workout.calories;` накапливают суммы. Возвращает один объект с общим количеством и двумя суммами. Если убрать одну строку суммирования, соответствующий итог будет равен 0. Controller getStatistics отправляет результат frontend loadStatistics.

### copyWorkout

Берёт original по id, ищет идентичную запись на указанную дату через find callback. Callback получает workout и возвращает Boolean при совпадении date, type, durationMin, calories, notes.

Если duplicate найден, `throw workoutError(409, 'An identical workout already exists on this date');` завершает операцию до записи JSON. Иначе из original создаётся новый объект с новым ID и датой.

```js
const workout = { ...original, id: randomUUID(), date };
workouts.push(workout);
return workout;
```

Удалить `id: randomUUID()` означает скопировать ID, что нарушает уникальность. Удалить проверку duplicate означает, что повтор на ту же дату будет добавлен. Функцию вызывает repeatWorkout в controller.

## 8. repositories/workoutRepository.js

Импортирует `readFile`, `writeFile`, `rename` из `node:fs/promises` и Promise-версию `setTimeout` из `node:timers/promises`. Пути построены через URL относительно файла. `lastWrite` хранит Promise предыдущего изменения.

| Функция | Parameters | Promise return | Кто вызывает |
| --- | --- | --- | --- |
| readWorkouts | нет | Array записей | service, changeWorkouts |
| saveWorkouts | workouts (Array) | undefined | changeWorkouts |
| changeWorkouts | change (callback) | результат callback после сохранения | service add/update/remove/copy |

```js
const text = await readFile(dataFile, 'utf-8');
const workouts = JSON.parse(text);
```

readFile возвращает Promise строки. JSON.parse преобразует JSON в JavaScript Array. Проверка Array.isArray выявляет корректный JSON неправильной структуры. Неверный JSON вызывает SyntaxError, который доходит до errorHandler со статусом 500.

saveWorkouts превращает массив в отформатированную строку через `JSON.stringify(workouts, null, 2)`, пишет временный файл и заменяет основной через rename. Это позволяет читать целый JSON даже во время сохранения. Если Windows временно блокирует файл в OneDrive, цикл пробует rename снова до пяти раз, делая паузу 50 ms. Другие ошибки передаются выше.

```js
await writeFile(tempFile, JSON.stringify(workouts, null, 2), 'utf-8');
await rename(tempFile, dataFile);
```

Вторая строка находится внутри try-блока цикла. Если удалить writeFile, нечего будет сохранять. Если убрать rename, изменится только временный файл, а основной JSON останется старым.

changeWorkouts — небольшая очередь для одного файла. `const write = lastWrite.then(async () => {...});` означает, что callback начнёт работать после предыдущего изменения. Внутри readWorkouts читает актуальные данные, `change(workouts)` изменяет массив, `await saveWorkouts(workouts)` ждёт запись и только после неё возвращается result. `lastWrite = write.catch(() => {});` сохраняет завершение текущей операции в очереди даже при ошибке. Ошибка самого write остаётся доступной вызывающему service. Если удалить присваивание lastWrite, параллельные запросы смогут прочитать один старый массив и потерять изменения. Восстанови строку.

## 9. middleware/validation.js

Импортов нет. Константы types, required, fields задают допустимые типы и поля. `id` отсутствует в fields и поэтому отклоняется. Middleware вызывается из workoutRoutes.js.

| Функция | Parameters | Return | Кто использует |
| --- | --- | --- | --- |
| validationError | details (Array) | Error со status=400, details | все validate-функции |
| validDate | value | Boolean | validateWorkout, validateRepeat |
| isObject | body | Boolean | validateWorkout, validateRepeat |
| validateWorkout | req, res, next | next() или next(error) | POST, PUT, PATCH routes |
| validateRepeat | req, res, next | next() или next(error) | POST /:id/repeat |
| validateQuery | req, res, next | next() или next(error) | GET / |

validDate проверяет String длиной 10, дату через `new Date(value)`, отсутствие NaN и точное совпадение ISO date. Например, 2026-02-30 считается недопустимым. isObject проверяет, что body существует, является объектом и не Array.

validateWorkout проверяет наличие объекта с полями. При POST/PUT перебирает required и проверяет `Object.hasOwn(body, field)`. При PATCH проверяет отправленные поля. Поскольку ограничения полей независимы друг от друга и уже хранящиеся записи прошли валидацию, объединение valid patch с valid record остаётся valid.

В цикле по Object.keys(body) неизвестные поля отклоняются, в том числе id. Type — один из пяти допустимых, date — корректная дата, durationMin — конечное число больше нуля, calories — конечное число от нуля, notes — String. Notes допускает пустую строку.

```js
if (details.length > 0) return next(validationError(details));
return next();
```

Если удалить первую строку, ошибочные данные дойдут до service. Если удалить вторую, при валидных данных запрос зависнет. Восстанови обе строки в конце функций validation.

validateRepeat принимает объект с единственным полем date. validateQuery перебирает все query parameters, проверяет каждый через switch. Type разрешает пустой фильтр или один из типов. Search принимает String. Sort и order имеют список значений. Page/limit должны преобразовываться в положительные safe integers. Дубли query parameter могут оказаться массивом и будут отклонены.

## 10. middleware/errorHandler.js

Импорты отсутствуют. Файл экспортирует 3 функции.

- `notFound(req, res, next)` создаёт Error со status 404 и вызывает next(error). app.js регистрирует после router. Без строки `error.status = 404;` ошибка будет обработана как 500.
- `methodNotAllowed(methods)` принимает String разрешённых methods и возвращает middleware callback `function (req, res, next)`. Callback задаёт header Allow, создаёт Error со status 405 и вызывает next. Используется в `.all()` router. Удаление `res.set('Allow', methods);` убирает подсказку о допустимых методах.
- `errorHandler(err, req, res, next)` принимает объект Error и 3 стандартных параметра middleware. Ищет status, по умолчанию 500. При 500 пишет подробности в terminal, клиенту возвращает короткое сообщение. При validation добавляет details. Return — Express response.

```js
return res.status(status).json(result);
```

Без этой строки ответ не завершится. Следи за четырьмя параметрами в объявлении errorHandler, потому что Express распознаёт специальное error middleware именно по ним. Функция экспортируется и используется в app.js.

## 11. middleware/logger.js

Импортирует `appendFile`, `mkdir` из `node:fs/promises`, `randomUUID` из `node:crypto`.

`requestLogger(req, res, next)` создаёт req.requestId, запоминает Date.now() и регистрирует callback на событие finish. Этот async callback получает фактические method, originalUrl, statusCode, вычисляет время, формирует одну строку. Он выводит её в terminal и дописывает в logs/requests.log. При ошибке записи лога выводит сообщение в console.error. Callback не возвращает полезного значения. requestLogger в конце вызывает next().

```js
req.requestId = randomUUID();
res.on('finish', async () => {
  // The real implementation writes the completed request.
});
next();
```

Если убрать requestId, невозможно связать JSON error и лог. Если убрать `await appendFile(logFile, line + '\n');`, запись останется только в terminal. Если убрать next(), запросы не дойдут до router. app.js использует requestLogger при каждом запросе, errorHandler читает req.requestId.

## 12. public/app.js

Frontend script подключается обычным тегом script из public/index.html. Импортов и экспортов нет. DOM elements находятся через `document.getElementById()`. `page` — текущая страница, `editingId` — ID редактируемой тренировки или null, `selectedId` — ID открытой записи или null.

Все функции работают в браузере и используют элементы из index.html.

| Функция | Parameters | Return / результат | Кто вызывает |
| --- | --- | --- | --- |
| showMessage | text, error=false | undefined, меняет текст и класс сообщения | loadWorkouts, CRUD, refresh |
| request | url, options={} | Promise JSON data, undefined для 204 или throw Error | loadWorkouts, loadStatistics, startEditing, saveWorkout, deleteWorkout, viewWorkout, repeatWorkout |
| loadWorkouts | нет | Promise<void>, выводит историю и pagination | refresh, resetPage, previousPage, nextPage |
| renderWorkouts | workouts (Array) | undefined, создаёт DOM rows | loadWorkouts |
| addButton | parent, text, action (callback) | undefined, создаёт button | renderWorkouts |
| loadStatistics | нет | Promise<void>, обновляет 3 счётчика | refresh |
| resetForm | нет | undefined, очищает форму и editingId | cancel click, saveWorkout, deleteWorkout |
| startEditing | id | Promise<void>, заполняет форму | Edit button callback |
| saveWorkout | event | Promise<void>, POST или PUT | submit event |
| deleteWorkout | id | Promise<void>, DELETE с confirm | Delete button callback |
| viewWorkout | id | Promise<void>, GET details и показывает секцию | View button callback |
| closeDetails | нет | undefined, скрывает секцию и сбрасывает selectedId | close click, saveWorkout, deleteWorkout, repeatWorkout |
| repeatWorkout | нет | Promise<void>, POST repeat с датой | repeat click |
| refresh | success (optional String) | Promise<void>, обновляет list/stats | startup и успешные изменения |
| resetPage | нет | undefined, page=1 и загрузка | change events |
| previousPage | нет | undefined, уменьшает page и загружает | previous click |
| nextPage | нет | undefined, увеличивает page и загружает | next click |

### request

`const response = await fetch(url, options);` отправляет запрос. Для status 204 функция завершает работу до response.json(), иначе parsing пустого body даст ошибку. JSON error message берётся из response. Если есть details, callback map превращает каждый detail в читабельную строку, join объединяет их. Удаление `if (!response.ok)` позволит ошибке выглядеть как обычный ответ.

### loadWorkouts и renderWorkouts

URLSearchParams собирает search, type, sort, order, page, limit. `await request('/api/workouts?' + query.toString())` отправляет их на backend. Если старая страница больше totalPages после удаления, page корректируется и запрос повторяется. renderWorkouts сначала очищает список посредством `list.textContent = '';`. Каждый for-of создаёт tr и td. `cell.textContent = value;` безопасно отображает user text. `row.appendChild(cell);` и `list.appendChild(row);` вставляют элементы в документ. Удаление последней строки оставит таблицу пустой. Кнопки получают callback `() => viewWorkout(workout.id)`, аналогично Edit и Delete. Callback захватывает ID конкретной записи. addButton вызывает `button.addEventListener('click', action);`.

Pagination использует previous.disabled и next.disabled. Zero results показывает сообщение No workouts found. При удалении записи с последней страницы загрузка возвращается на существующую страницу.

### Управление формой и запись

startEditing получает запись через GET, устанавливает editingId и заполняет поля. resetForm очищает input и переводит форму обратно в режим Add.

```js
event.preventDefault();
```

Без этой строки submit вызовет обычную отправку HTML form с перезагрузкой. saveWorkout собирает поля, преобразует numeric input через Number, выбирает POST для новой записи или PUT при editingId. С JSON header и `body: JSON.stringify(data)` request отправляет JSON. Без Number сервер отклонит String вместо числа. Без header express.json не разберёт body. После успешного response resetForm, closeDetails и refresh обновляют страницу через DOM.

### Просмотр, удаление и повтор

viewWorkout отправляет GET по ID и безопасно записывает детали через textContent. detailsPanel.hidden=false делает секцию видимой. closeDetails скрывает её.

`if (!confirm('Delete this workout?')) return;` останавливает удаление при Cancel. deleteWorkout отправляет DELETE и ждёт refresh.

repeatWorkout читает дату, отправляет POST /api/workouts/:id/repeat с `JSON.stringify({ date })`. При 409 ошибка появляется в строке message, детали остаются открыты. При успехе closeDetails и refresh обновляют историю и статистику.

### Events

```js
form.addEventListener('submit', saveWorkout);
filter.addEventListener('change', resetPage);
next.addEventListener('click', nextPage);
refresh();
```

Если удалить submit listener, форма не выполнит fetch. Если удалить refresh() в самом конце файла, первая загрузка истории и статистики не начнётся. Восстанови соответствующие строки. В данном проекте UI использует PUT для редактирования всей формы. PATCH можно продемонстрировать отдельно через HTTP request.

## 13. Полный жизненный цикл CRUD

| Operation | Путь данных |
| --- | --- |
| GET list | loadWorkouts → fetch → logger → GET route → validateQuery → getWorkouts → listWorkouts → readWorkouts → JSON.parse → filter/search/sort/slice → res.status(200).json(result) → request → renderWorkouts |
| GET one | viewWorkout/startEditing → fetch с id → logger → getWorkout → findWorkout → readWorkouts → findIndex → 200 JSON → детали/форма |
| POST | saveWorkout → JSON body → logger → express.json → validateWorkout → createWorkout → addWorkout → changeWorkouts → read/push/save → 201 JSON → refresh |
| PUT | saveWorkout при editingId → JSON body → logger → express.json → validateWorkout (все required fields) → replaceWorkout → updateWorkout(false) → read/replace/save → 200 JSON → refresh |
| PATCH | HTTP PATCH с частью полей → logger → express.json → validateWorkout (submitted fields) → patchWorkout → updateWorkout(true) → read/merge/save → 200 JSON |
| DELETE | confirm → fetch DELETE → logger → deleteWorkout controller → removeWorkout → read/splice/save → 204 end → request → refresh |

У каждой операции finish handler создаёт строку лога. Если validation завершилась ошибкой, controller и service не вызываются. Если service выбросил ошибку 404/409 или repository встретил неправильный JSON, Express передаёт err в errorHandler.

## 14. HTTP и вопросы на защите

- **GET** читает. **POST** создаёт. **PUT** полностью заменяет resource fields. **PATCH** меняет часть. **DELETE** удаляет.
- 200 — успех. 201 — создан новый ресурс. 204 — успешный DELETE без body. 400 — неправильный request. 404 — ресурс или route отсутствует. 405 — method не разрешён. 409 — бизнес-правило запрещает повтор. 500 — неожиданная ошибка.
- `req.params.id` берётся из /:id. `req.query` содержит query parameters URL. `req.body` содержит разобранный JSON.
- `async` объявляет функцию, возвращающую Promise. `await` ждёт результат Promise внутри async функции, пока Node.js может обслуживать другие запросы.
- `JSON.parse` преобразует JSON string в JS value. `JSON.stringify` преобразует JS value в JSON string.
- Middleware вызывается в порядке регистрации. `next()` передаёт обычное управление, `next(error)` передаёт ошибку.
- ID генерируется через randomUUID(). Validation запрещает входной id, update сохраняет старый id.
- Данные остаются в JSON после перезапуска, так как service ждёт saveWorkouts до отправки ответа.
- Query pagination применяется после filter/search/sort, поэтому totals описывают весь набор совпадений.
- `textContent` безопасен для отображения user input. Он отображает HTML-подобную строку как текст.
- Статистика рассчитана по всем тренировкам, включая те, которые не попали в текущую страницу.

## 15. Сценарий демонстрации

1. Запусти npm start, открой dashboard. Покажи 20 тренировок и totals.
2. Выбери cardio, введи run, измени сортировку и page size.
3. Добавь тренировку, покажи строку и новые totals.
4. Нажми View, затем Edit, смени duration, сохрани.
5. Нажми View и Repeat workout с другой датой. Покажи новую запись. Повтор с той же датой выдаёт 409.
6. Удали тестовые записи с подтверждением.
7. Продемонстрируй PATCH с одним полем и 400 при защищённом id.
8. Покажи data/workouts.json и logs/requests.log, затем объясни цепочку запроса.

Пример PATCH из PowerShell:

```powershell
Invoke-RestMethod -Method Patch -Uri http://localhost:3000/api/workouts/w-101 -ContentType 'application/json' -Body '{"durationMin":45}'
```

Этот запрос изменит тренировку w-101. Для возврата к исходному значению выполни такой же PATCH с durationMin=40. Перед защитой прорешай LIVE_CODING_GUIDE.md самостоятельно.
