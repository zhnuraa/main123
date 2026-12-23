import { readFile, writeFile, rename } from 'node:fs/promises';
import { setTimeout } from 'node:timers/promises';

const dataFile = new URL('../data/workouts.json', import.meta.url);
const tempFile = new URL('../data/workouts.tmp', import.meta.url);
let lastWrite = Promise.resolve();

// Read the stored JSON array. Invalid JSON reaches the error handler.
export async function readWorkouts() {
  const text = await readFile(dataFile, 'utf-8');
  const workouts = JSON.parse(text);
  if (!Array.isArray(workouts)) {
    throw new Error('Stored workouts must be an array');
  }
  return workouts;
}

// Save to a temporary file first so readers always see complete JSON.
async function saveWorkouts(workouts) {
  await writeFile(tempFile, JSON.stringify(workouts, null, 2), 'utf-8');

  // Windows may briefly lock a file in a synchronized folder.
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      await rename(tempFile, dataFile);
      return;
    } catch (error) {
      if (error.code !== 'EPERM' || attempt === 5) throw error;
      await setTimeout(50);
    }
  }
}

// Wait for the previous change before reading and saving again.
export function changeWorkouts(change) {
  const write = lastWrite.then(async () => {
    const workouts = await readWorkouts();
    const result = change(workouts);
    await saveWorkouts(workouts);
    return result;
  });
  lastWrite = write.catch(() => {});
  return write;
}
