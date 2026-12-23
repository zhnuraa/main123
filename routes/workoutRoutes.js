import { Router } from 'express';
import {
  getWorkouts, getWorkout, createWorkout, replaceWorkout,
  patchWorkout, deleteWorkout, getStatistics, repeatWorkout
} from '../controllers/workoutController.js';
import { validateWorkout, validateQuery, validateRepeat } from '../middleware/validation.js';
import { methodNotAllowed } from '../middleware/errorHandler.js';

const router = Router();

router.route('/')
  .get(validateQuery, getWorkouts)
  .post(validateWorkout, createWorkout)
  .all(methodNotAllowed('GET, POST'));

router.route('/stats')
  .get(getStatistics)
  .all(methodNotAllowed('GET'));

router.route('/:id/repeat')
  .post(validateRepeat, repeatWorkout)
  .all(methodNotAllowed('POST'));

router.route('/:id')
  .get(getWorkout)
  .put(validateWorkout, replaceWorkout)
  .patch(validateWorkout, patchWorkout)
  .delete(deleteWorkout)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

export default router;
