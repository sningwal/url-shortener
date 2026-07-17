import { Kafka, Consumer, EachMessagePayload } from 'kafkajs';
import { ClickModel } from '../models/click.model';
import logger from '../utils/logger';
import { clickAnalyticsCounter, duplicateMessageCounter } from '../utils/metrics';
import { getGeoLocation } from "../utils/geo";


class KafkaConsumer {
  private consumer: Consumer;
  private isConnected: boolean = false;

  constructor() {
    const kafka = new Kafka({
      clientId: 'url-shortener-analytics',
      brokers: [process.env.KAFKA_BROKERS || 'localhost:9092'],
    });

    this.consumer = kafka.consumer({
      groupId: 'analytics-group',
    });
  }

  async connect(): Promise<void> {
    if (this.isConnected) return;

    try {
      await this.consumer.connect();
      this.isConnected = true;
      logger.info('Kafka consumer connected');
    } catch (error:any) {
      logger.error('Failed to connect Kafka consumer:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (!this.isConnected) return;

    try {
      await this.consumer.disconnect();
      this.isConnected = false;
      logger.info('Kafka consumer disconnected');
    } catch (error:any) {
      logger.error('Failed to disconnect Kafka consumer:', error);
    }
  }

  async subscribe(topic: string): Promise<void> {
    try {
      await this.consumer.subscribe({ topic, fromBeginning: false });
      logger.info(`Subscribed to topic: ${topic}`);
    } catch (error:any) {
      logger.error(`Failed to subscribe to topic ${topic}:`, error);
      throw error;
    }
  }

  async processMessages(): Promise<void> {
    await this.consumer.run({
      eachMessage: async ({ topic, partition, message }: EachMessagePayload) => {
        try {
          const value = message.value?.toString();
          if (!value) return;

          const payload = JSON.parse(value);
          logger.info(`Processing message from topic ${topic}:`, payload);
          logger.info(`event received at kafka consumer event id:${payload?.eventId}`);
          // Process analytics data
          await this.saveAnalytics(payload);
          logger.info(`Successfully processed message from topic ${topic}`);
        } catch (error:any) {
          logger.error(`Error processing message from topic ${topic}:`, error);
          clickAnalyticsCounter.inc({ status: 'error' });
        }
      },
    });
  }

  private async saveAnalytics(payload: any): Promise<void> {
    // const geoLocation = getGeoLocation(payload.ip);
    try {
      await ClickModel.create({
        event_id: payload.eventId,
        short_link_id: payload.shortLinkId,
        ip_address: payload.ip,
        country: '', // You can add IP geolocation here
        referrer: payload.data?.referrer || '',
        is_unique: payload.data?.isUnique,
        utm_source: payload.data?.utm_parameters?.utm_source || '',
        utm_medium: payload.data?.utm_parameters?.utm_medium || '',
        utm_campaign: payload.data?.utm_parameters?.utm_campaign || '',
        device: {
          user_agent: payload.data?.device?.userAgent || '',
          device_type: payload.data?.device?.deviceType || 'unknown',
          language: payload.data?.device?.language || '',
          platform: payload.data?.device?.platform || '',
          resolution: payload.data?.device?.screenResolution || '',
          timezone: payload.data?.device?.timezone || ''
        },
        created_at: new Date(payload.timestamp)
      });
      clickAnalyticsCounter.inc({ status: 'success' });
    } catch (error:any) {
      // Handle duplicate key error (MongoDB error code 11000)
      if (error.code === 11000) {
        logger.info(`Duplicate message ${payload.eventId}, skipping`);
        duplicateMessageCounter.inc({ topic: 'url-clicks' });
        return; // Silently skip duplicates
      }
      logger.error('Error saving click analytics from Kafka:', error);
      clickAnalyticsCounter.inc({ status: 'error' });
      throw error;
    }
  }
}

export const kafkaConsumer = new KafkaConsumer();
