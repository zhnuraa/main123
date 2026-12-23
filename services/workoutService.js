import { randomUUID } from 'node:crypto';
import { readWorkouts, changeWorkouts } from '../repositories/workoutRepository.js';

function workoutError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function findIndex(workouts, id) {
  const index = workouts.findIndex(workout => workout.id === id);
  if (index === -1) {
    throw workoutError(404, `Workout with id ${id} not found`);
  }
  return index;
}

export async function listWorkouts(query) {
  let workouts = await readWorkouts();

  // Filter by type, then search the type and notes.
  if (query.type) {
    workouts = workouts.filter(workout => workout.type.toLowerCase() === query.type.toLowerCase());
  }
  if (query.search) {
    const search = query.search.toLowerCase();
    workouts = workouts.filter(workout =>
      workout.type.toLowerCase().includes(search) ||
      workout.notes.toLowerCase().includes(search)
    );
  }

  // Sort by date, duration or calories in the selected direction.
  const sort = query.sort || 'date';
  const order = query.order || 'asc';
  workouts.sort((a, b) => {
    if (a[sort] === b[sort]) return 0;
    if (order === 'desc') {
      return a[sort] < b[sort] ? 1 : -1;
    }
    return a[sort] > b[sort] ? 1 : -1;
  });

  // Count filtered records before selecting the requested page.
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 5);
  const totalItems = workouts.length;
  const start = (page - 1) * limit;
  const end = start + limit;

  return {
    data: workouts.slice(start, end),
    pagination: {
      page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit)
    }
  };
}

export async function findWorkout(id) {
  const workouts = await readWorkouts();
  return workouts[findIndex(workouts, id)];
}

export async function addWorkout(data) {
  return changeWorkouts(workouts => {
    const workout = {
      id: randomUUID(),
      type: data.type,
      date: data.date,
      durationMin: data.durationMin,
      calories: data.calories,
      notes: data.notes || ''
    };
    workouts.push(workout);
    return workout;
  });
}

export async function updateWorkout(id, data, partial) {
  return changeWorkouts(workouts => {
    const index = findIndex(workouts, id);
    if (partial) {
      workouts[index] = { ...workouts[index], ...data, id };
    } else {
      workouts[index] = { id, ...data, notes: data.notes || '' };
    }
    return workouts[index];
  });
}

export async function removeWorkout(id) {
  return changeWorkouts(workouts => {
    const index = findIndex(workouts, id);
    workouts.splice(index, 1);
  });
}

export async function calculateStatistics() {
  const workouts = await readWorkouts();
  let totalDuration = 0;
  let totalCalories = 0;

  for (const workout of workouts) {
    totalDuration += workout.durationMin;
    totalCalories += workout.calories;
  }

  return { totalWorkouts: workouts.length, totalDuration, totalCalories };
}

// Copy a workout to a new date, preventing an identical repeat.
export async function copyWorkout(id, date) {
  return changeWorkouts(workouts => {
    const original = workouts[findIndex(workouts, id)];
    const duplicate = workouts.find(workout =>
      workout.date === date &&
      workout.type === original.type &&
      workout.durationMin === original.durationMin &&
      workout.calories === original.calories &&
      workout.notes === original.notes
    );
    if (duplicate) {
      throw workoutError(409, 'An identical workout already exists on this date');
    }
    const workout = { ...original, id: randomUUID(), date };
    workouts.push(workout);
    return workout;
  });
}
