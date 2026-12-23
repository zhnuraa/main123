# Workout Logger

An Express.js application for tracking workouts with JSON file storage.

## Run locally

1. Install Node.js.
2. Run `npm install` in this folder.
3. Run `npm start` (or `npm run dev` for automatic restart).
4. Open http://localhost:3000. Set the PORT environment variable to use another port.

The dataset is stored in `data/workouts.json`. Requests are recorded in `logs/requests.log`.

## API

| Method | Path | Result |
| --- | --- | --- |
| GET | /api/workouts | Filtered, searched, sorted and paginated workouts |
| GET | /api/workouts/:id | Workout details |
| POST | /api/workouts | Create |
| PUT | /api/workouts/:id | Replace fields |
| PATCH | /api/workouts/:id | Change submitted fields |
| DELETE | /api/workouts/:id | Delete |
| GET | /api/workouts/stats | Total workouts, training minutes and calories |
| POST | /api/workouts/:id/repeat | Copy workout to a new date; 409 for an identical workout on that date |

Example query: `/api/workouts?type=cardio&search=run&sort=durationMin&order=desc&page=1&limit=5`

Valid types are cardio, strength, yoga, hiit and swimming. Dates use YYYY-MM-DD. Duration must be positive and calories must be zero or higher. Notes are optional. The server generates IDs.

The list API returns data and pagination objects. Available sort fields are date, durationMin and calories. Default order is asc, page is 1 and limit is 5.

## Study guides

- DEFENSE_GUIDE.md explains the actual application in Russian.
- LIVE_CODING_GUIDE.md includes deleted-line exercises and answers in Russian.
