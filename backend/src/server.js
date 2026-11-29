import { app } from './app.js';
import { config } from './config.js';
import { connectDatabase } from './db.js';

try {
  await connectDatabase(config.mongoUri);
  app.listen(config.port, '0.0.0.0', () => console.info(`SHALLOM SHOPS listening on port ${config.port} (${config.nodeEnv})`));
} catch (error) {
  console.error(`Unable to connect to MongoDB at ${config.mongoUri}. Start/configure MongoDB before starting the application.`, error.message);
  process.exitCode = 1;
}