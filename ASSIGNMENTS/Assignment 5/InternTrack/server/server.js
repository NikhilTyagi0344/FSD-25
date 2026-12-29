import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { Opportunity } from './models/Opportunity.js';
import { runSeed } from './seeds/seed.js';

let server = null;

async function startServer() {
  try {
    await connectDatabase();
    console.log(`[InternTrack] MongoDB connected (${env.NODE_ENV})`);

    const app = createApp();
    server = app.listen(env.PORT, '0.0.0.0', () => {
      console.log(`[InternTrack] Server listening on http://0.0.0.0:${env.PORT}`);
    });

    // Non-destructive initial seed for fresh cloud databases when explicitly opted in
    if (env.AUTO_SEED_IF_EMPTY) {
      const existingCount = await Opportunity.countDocuments();
      if (existingCount === 0) {
        console.log('[InternTrack] Empty database detected; running idempotent demo seed...');
        await runSeed();
      }
    }
  } catch (error) {
    console.error('[InternTrack] Startup failure:', error.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`[InternTrack] Received ${signal}. Closing server gracefully...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
