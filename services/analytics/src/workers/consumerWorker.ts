import dotenv from 'dotenv';
import { connectToMongoDB } from '../config/mongodb';
import { kafkaConsumer } from '../services/kafkaConsumer';
import logger from '../utils/logger';

// Load environment variables
dotenv.config();

export const startConsumer = async () => {
  try {
    // Connect to MongoDB
    await connectToMongoDB();
    logger.info('Connected to MongoDB');

    // Connect to Kafka consumer
    await kafkaConsumer.connect();
    logger.info('Connected to Kafka consumer');

    // Subscribe to the url-clicks topic
    await kafkaConsumer.subscribe('url-clicks');
    logger.info('Subscribed to url-clicks topic');

    // Start processing messages
    await kafkaConsumer.processMessages();
    logger.info('Kafka consumer started processing messages');

    // Handle graceful shutdown
    process.on('SIGINT', async () => {
      logger.info('Received SIGINT, shutting down gracefully...');
      await kafkaConsumer.disconnect();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      logger.info('Received SIGTERM, shutting down gracefully...');
      await kafkaConsumer.disconnect();
      process.exit(0);
    });

  } catch (error:any) {
    logger.error('Error starting consumer worker:', error);
    process.exit(1);
  }
};

// startConsumer();
