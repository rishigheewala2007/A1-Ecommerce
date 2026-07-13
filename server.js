const app = require('./app');
const connectDB = require('./config/db');
const logger = require('./config/logger');

const BASE_PORT = parseInt(process.env.PORT, 10) || 5000;
const MAX_PORT_ATTEMPTS = 10;

const startServer = port => {
  const server = app.listen(port, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${port}`);
    logger.info(`Server successfully started in ${process.env.NODE_ENV || 'development'} mode on port ${port}`);
  });

  server.on('error', err => {
    if (err.code === 'EADDRINUSE') {
      if (port < BASE_PORT + MAX_PORT_ATTEMPTS) {
        const nextPort = port + 1;
        const warning = `Port ${port} is already in use. Trying port ${nextPort} instead.`;
        console.warn(warning);
        logger.warn(warning, { error: err });
        return startServer(nextPort);
      }

      const message = `Port ${port} is already in use. Could not bind after ${MAX_PORT_ATTEMPTS} attempts.`;
      console.error(message);
      logger.error(message, { error: err });
      process.exit(1);
    }

    console.error(`Server error: ${err.message}`);
    logger.error(`Server startup failed`, { error: err });
    process.exit(1);
  });
};

connectDB().then(() => {
  startServer(BASE_PORT);
}).catch(err => {
  console.error(`Failed to connect to database: ${err.message}`);
  logger.error(`Failed to connect to MongoDB database at startup`, { error: err });
  process.exit(1);
});
