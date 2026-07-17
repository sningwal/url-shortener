import dotenv from 'dotenv';
import { connectToMongoDB } from '../config/mongodb';
import { dlqConsumer } from '../services/dlqConsumer';
import logger from '../utils/logger';

// Load environment variables
dotenv.config();

export const startDLQConsumer = async () => {
  try {
    // Connect to MongoDB
    await connectToMongoDB();
    logger.info('Connected to MongoDB');

    // Connect to DLQ consumer
    await dlqConsumer.connect();
    logger.info('Connected to DLQ consumer');

    // Subscribe to the DLQ topic
    await dlqConsumer.subscribe('url-clicks-dlq');
    logger.info('Subscribed to url-clicks-dlq topic');

    // Start processing messages
    await dlqConsumer.processMessages();
    logger.info('DLQ consumer started processing messages');

    // Handle graceful shutdown
    process.on('SIGINT', async () => {
      logger.info('Received SIGINT, shutting down gracefully...');
      await dlqConsumer.disconnect();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      logger.info('Received SIGTERM, shutting down gracefully...');
      await dlqConsumer.disconnect();
      process.exit(0);
    });

  } catch (error:any) {
    logger.error('Error starting DLQ consumer worker:', error);
    process.exit(1);
  }
};

// startDLQConsumer();
