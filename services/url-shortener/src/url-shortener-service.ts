import app from "./app";
import { connectToMongoDB , disconnectFromMongoDB} from "./config/mongodb";
import { kafkaProducer } from "./kafka/kafkaProducer";
import { outboxProcessor } from "./workers/outboxProcessor";

import logger from "./observability/logging/logger";

const startServer = async () => {
  const port = 9000;
  await connectToMongoDB();
  
  // Initialize Kafka producer
  try {
    await kafkaProducer.connect();
    logger.info('Kafka producer initialized');
  } catch (error:any) {
    logger.error('Failed to initialize Kafka producer:', error);
  }

  // Start outbox processor
  try {
    await outboxProcessor.start();
    logger.info('Outbox processor started');
  } catch (error:any) {
    logger.error('Failed to start outbox processor:', error);
  }

  app.listen(port, () => {
    console.log(`Listening on port: ${port}`);
  });

  // Handle graceful shutdown
  process.on('SIGINT', async () => {
    logger.info('Received SIGINT, shutting down gracefully...');
    await outboxProcessor.stop();
    await kafkaProducer.disconnect();
    await disconnectFromMongoDB();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    logger.info('Received SIGTERM, shutting down gracefully...');
    await outboxProcessor.stop();
    await kafkaProducer.disconnect();
    await disconnectFromMongoDB();
    process.exit(0);
  });
};

startServer();