const http = require('http');
const mongoose = require('mongoose');
const { env, validateEnv } = require('./config/env');
const { connectDB } = require('./config/db');
const { createApp } = require('./app');
const { initSocket } = require('./socket/socketManager');

async function startServer() {
  validateEnv();

  await connectDB();

  const { app, allowedOrigins } = createApp();
  const httpServer = http.createServer(app);

  initSocket(httpServer, allowedOrigins);

  httpServer.listen(env.port, () => {
    console.log(`[server] TempBox API listening on port ${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.log(`[server] Received ${signal}. Shutting down gracefully...`);
    httpServer.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('[server] Fatal startup error:', err);
  process.exit(1);
});
