import express from 'express';
import { fileURLToPath } from 'node:url';
import workoutRoutes from './routes/workoutRoutes.js';
import { requestLogger } from './middleware/logger.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();
const publicFolder = fileURLToPath(new URL('./public/', import.meta.url));

app.use(requestLogger);
app.use(express.json());
app.get('/', (req, res) => {
  res.sendFile('index.html', { root: publicFolder });
});
app.use(express.static(publicFolder));
app.use('/api/workouts', workoutRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
