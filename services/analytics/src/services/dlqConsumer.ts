import { Kafka, Consumer, EachMessagePayload } from 'kafkajs';
import logger from '../utils/logger';

interface DLQMessage {
  originalMessage: any;
  error: string;
  retryCount: number;
  failedAt: string;
  originalTopic: string;
  eventId: string;
  eventType: string;
  createdAt: string;
}

class DLQConsumer {
  private consumer: Consumer;
  private isConnected: boolean = false;

  constructor() {
    const kafka = new Kafka({
      clientId: 'url-shortener-dlq',
      brokers: [process.env.KAFKA_BROKERS || 'localhost:9092'],
    });

    this.consumer = kafka.consumer({
      groupId: 'dlq-group',
    });
  }

  async connect(): Promise<void> {
    if (this.isConnected) return;

    try {
      await this.consumer.connect();
      this.isConnected = true;
      logger.info('DLQ consumer connected');
    } catch (error:any) {
      logger.error('Failed to connect DLQ consumer:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (!this.isConnected) return;

    try {
      await this.consumer.disconnect();
      this.isConnected = false;
      logger.info('DLQ consumer disconnected');
    } catch (error:any) {
      logger.error('Failed to disconnect DLQ consumer:', error);
    }
  }

  async subscribe(topic: string): Promise<void> {
    try {
      await this.consumer.subscribe({ topic, fromBeginning: false });
      logger.info(`Subscribed to DLQ topic: ${topic}`);
    } catch (error:any) {
      logger.error(`Failed to subscribe to DLQ topic ${topic}:`, error);
      throw error;
    }
  }

  async processMessages(): Promise<void> {
    await this.consumer.run({
      eachMessage: async ({ topic, partition, message }: EachMessagePayload) => {
        try {
          const value = message.value?.toString();
          if (!value) return;

          const dlqMessage: DLQMessage = JSON.parse(value);
          logger.info(`Processing DLQ message: ${dlqMessage.eventId}`);

          // Analyze failure type and take appropriate action
          await this.handleDLQMessage(dlqMessage);

          logger.info(`Successfully processed DLQ message ${dlqMessage.eventId}`);
        } catch (error:any) {
          logger.error(`Error processing DLQ message:`, error);
        }
      },
    });
  }

  private async handleDLQMessage(dlqMessage: DLQMessage): Promise<void> {
    const errorLower = dlqMessage.error.toLowerCase();

    // Transient errors - safe to retry
    if (errorLower.includes('timeout') || 
        errorLower.includes('connection') || 
        errorLower.includes('network') ||
        errorLower.includes('econnrefused')) {
      logger.info(`Transient error detected for ${dlqMessage.eventId}, retrying...`);
      // await this.retryToMainTopic(dlqMessage);
    }
    // Validation errors - manual intervention needed
    else if (errorLower.includes('validation') || 
             errorLower.includes('invalid') ||
             errorLower.includes('schema')) {
      logger.warn(`Validation error for ${dlqMessage.eventId}, manual intervention required`);
      await this.alertManualIntervention(dlqMessage);
    }
    // Unknown errors - escalate
    else {
      logger.error(`Unknown error type for ${dlqMessage.eventId}, escalating`);
      await this.escalateToOps(dlqMessage);
    }
  }

  // private async retryToMainTopic(dlqMessage: DLQMessage): Promise<void> {
  //   try {
  //     await kafkaProducer.sendMessage(
  //       dlqMessage.originalTopic,
  //       dlqMessage.originalMessage.shortLinkId,
  //       dlqMessage.originalMessage
  //     );
  //     logger.info(`Successfully retried message ${dlqMessage.eventId} to main topic`);
  //   } catch (error:any) {
  //     logger.error(`Failed to retry message ${dlqMessage.eventId}:`, error);
  //     // If retry fails, it will end up in DLQ again
  //   }
  // }

  private async alertManualIntervention(dlqMessage: DLQMessage): Promise<void> {
    // In production, send alerts to monitoring systems
    logger.error(`🚨 MANUAL INTERVENTION REQUIRED - Event: ${dlqMessage.eventId}, Error: ${dlqMessage.error}`);
    logger.error(`Payload: ${JSON.stringify(dlqMessage.originalMessage)}`);
  }

  private async escalateToOps(dlqMessage: DLQMessage): Promise<void> {
    // In production, escalate to operations team
    logger.error(`🚨 ESCALATING TO OPS - Event: ${dlqMessage.eventId}, Error: ${dlqMessage.error}`);
    logger.error(`Payload: ${JSON.stringify(dlqMessage.originalMessage)}`);
  }
}

export const dlqConsumer = new DLQConsumer();
