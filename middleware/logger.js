import { appendFile, mkdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

const logFolder = new URL('../logs/', import.meta.url);
const logFile = new URL('requests.log', logFolder);

export function requestLogger(req, res, next) {
  req.requestId = randomUUID();
  const start = Date.now();

  res.on('finish', async () => {
    const time = Date.now() - start;
    const line = `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${time}ms ${req.requestId}`;
    console.log(line);
    try {
      await mkdir(logFolder, { recursive: true });
      await appendFile(logFile, line + '\n');
    } catch (error) {
      console.error('Log error:', error.message);
    }
  });
  next();
}
