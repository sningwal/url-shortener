import { Kafka, Producer } from 'kafkajs';
import logger from '../observability/logging/logger';
import {OutboxModel} from "../models/outbox.model";

class KafkaProducer {
  private producer: Producer;
  private isConnected: boolean = false;

  constructor() {
    const kafka = new Kafka({
      clientId: 'url-shortener',
      brokers: [process.env.KAFKA_BROKERS || 'localhost:9092'],
    });

    this.producer = kafka.producer();
  }

  async connect(): Promise<void> {
    if (this.isConnected) return;

    try {
      await this.producer.connect();
      this.isConnected = true;
      logger.info('Kafka producer connected');
    } catch (error:any) {
      logger.error('Failed to connect Kafka producer:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (!this.isConnected) return;

    try {
      await this.producer.disconnect();
      this.isConnected = false;
      logger.info('Kafka producer disconnected');
    } catch (error:any) {
      logger.error('Failed to disconnect Kafka producer:', error);
    }
  }

  async sendMessage(topic: string, key: string, value: any, source: string): Promise<void> {
    if (!this.isConnected) {
      await this.connect();
    }

    try {
      await this.producer.send({
        topic,
        messages: [
          {
            key,
            value: JSON.stringify(value),
            timestamp: Date.now().toString(),
          },
        ],
      });
      logger.info(`Message sent to topic ${topic} with eventId ${value?.eventId} via ${source}`);
      // Mark as published if successful
      await OutboxModel.updateOne(
          { "payload.eventId": value.eventId },
          {
            $set: {
              status: "published",
              publishedAt: new Date(),
            },
          }
      );

    } catch (error:any) {
      logger.error(`Failed to send message to topic ${topic}:`, error);
      throw error;
    }
  }
}

export const kafkaProducer = new KafkaProducer();
