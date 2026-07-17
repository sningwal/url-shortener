import app from "./app";
import { connectToMongoDB } from "./config/mongodb";
import logger from "./utils/logger";
import {startConsumer} from "./workers/consumerWorker";
import {startDLQConsumer} from "./workers/dlqWorker";

import { initializeGeoDB } from "./utils/geo";



const startServer = async () => {
  const port = 9001;
  await connectToMongoDB();
  await startConsumer();
  await startDLQConsumer();

  await initializeGeoDB();


  app.listen(port, () => {
    console.log(`Listening on port: ${port}`);
  });

  // Handle graceful shutdown
  process.on('SIGINT', async () => {
    logger.info('Received SIGINT, shutting down gracefully...');

    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    logger.info('Received SIGTERM, shutting down gracefully...');
    process.exit(0);
  });
};

startServer();