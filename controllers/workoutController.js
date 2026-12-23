import * as service from '../services/workoutService.js';

export async function getWorkouts(req, res) {
  const result = await service.listWorkouts(req.query);
  return res.status(200).json(result);
}

export async function getWorkout(req, res) {
  const workout = await service.findWorkout(req.params.id);
  return res.status(200).json(workout);
}

export async function createWorkout(req, res) {
  const workout = await service.addWorkout(req.body);
  return res.status(201).json(workout);
}

export async function replaceWorkout(req, res) {
  const workout = await service.updateWorkout(req.params.id, req.body, false);
  return res.status(200).json(workout);
}

export async function patchWorkout(req, res) {
  const workout = await service.updateWorkout(req.params.id, req.body, true);
  return res.status(200).json(workout);
}

export async function deleteWorkout(req, res) {
  await service.removeWorkout(req.params.id);
  return res.status(204).end();
}

export async function getStatistics(req, res) {
  const statistics = await service.calculateStatistics();
  return res.status(200).json(statistics);
}

export async function repeatWorkout(req, res) {
  const workout = await service.copyWorkout(req.params.id, req.body.date);
  return res.status(201).json(workout);
}
