import { OutboxModel } from "../models/outbox.model";
import { kafkaProducer } from "../kafka/kafkaProducer";
import { kafkaCircuitBreaker } from "../utils/circuitBreaker";
import logger from "../observability/logging/logger";

const PROCESSING_INTERVAL = 5000; // 5 seconds
const CLEANUP_INTERVAL = 60 * 60 * 1000; // 1 hour
const PUBLISHED_RETENTION_DAYS = 7;

class OutboxProcessor {
  private isRunning = false;
  private intervalId: NodeJS.Timeout | null = null;
  private cleanupIntervalId: NodeJS.Timeout | null = null;

  async start(): Promise<void> {
    if (this.isRunning) {
      logger.warn("Outbox processor is already running");
      return;
    }

    this.isRunning = true;

    logger.info("Starting Outbox Processor...");

    // Process immediately
    await this.processPendingEvents();

    // Poll every 5 seconds
    this.intervalId = setInterval(async () => {
      await this.processPendingEvents();
    }, PROCESSING_INTERVAL);

    // Cleanup old published events
    this.cleanupIntervalId = setInterval(async () => {
      await this.cleanupOldRecords();
    }, CLEANUP_INTERVAL);

    logger.info("Outbox processor started");
  }

  async stop(): Promise<void> {
    this.isRunning = false;

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    if (this.cleanupIntervalId) {
      clearInterval(this.cleanupIntervalId);
      this.cleanupIntervalId = null;
    }

    logger.info("Outbox processor stopped");
  }

  private async processPendingEvents(): Promise<void> {
    try {
      const events = await OutboxModel.find({
        status: "pending",
      })
          .sort({ createdAt: 1 })
          .limit(100);

      if (events.length === 0) {
        return;
      }

      logger.info(`Found ${events.length} pending outbox events`);

      for (const event of events) {
        await this.processEvent(event);
      }
    } catch (error:any) {
      logger.error("Failed to process pending events", error);
    }
  }

  private async processEvent(event: any): Promise<void> {
    try {
      await kafkaCircuitBreaker.execute(async () => {
        await kafkaProducer.sendMessage(
            "url-clicks",
            event.payload.shortLinkId,
            event.payload,
            "outbox"
        );
      });

      await OutboxModel.findByIdAndUpdate(event._id, {
        status: "published",
        publishedAt: new Date(),
      });

      logger.info(`Published outbox event ${event._id}`);
    } catch (error:any) {
      logger.error(
          `Failed to publish outbox event ${event._id}. Will retry later.`,
          error
      );
      // Do nothing.
      // Status remains "pending".
      // The processor will retry on the next polling cycle.
    }
  }

  private async cleanupOldRecords(): Promise<void> {
    try {
      const cutoff = new Date(
          Date.now() -
          PUBLISHED_RETENTION_DAYS * 24 * 60 * 60 * 1000
      );

      const result = await OutboxModel.deleteMany({
        status: "published",
        publishedAt: { $lt: cutoff },
      });

      if (result.deletedCount > 0) {
        logger.info(
            `Deleted ${result.deletedCount} published outbox records`
        );
      }
    } catch (error:any) {
      logger.error("Failed to cleanup outbox records", error);
    }
  }
}

export const outboxProcessor = new OutboxProcessor();
