import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
import { connectDatabase } from './config/db.js';
const port = Number(process.env.PORT) || 5000;

try {
  await connectDatabase();
  const server = app.listen(port, () => {
    console.log(`Student Management API listening on http://localhost:${port}`);
  });

  const shutdown = () => {
    server.close(() => {
      mongoose.disconnect()
        .then(() => process.exit(0))
        .catch((error) => {
          console.error('Unable to close MongoDB cleanly:', error.message);
          process.exit(1);
        });
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
} catch (error) {
  console.error('Unable to start the API:', error.message);
  process.exit(1);
}
