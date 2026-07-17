import { v4 as uuidv4 } from "uuid";

import { kafkaProducer } from "../kafka/kafkaProducer";
import { kafkaCircuitBreaker } from "../utils/circuitBreaker";
import * as outboxRepository from "../repositories/outbox.repository";

import logger from "../observability/logging/logger";
import { KafkaTopics } from "../kafka/topics";
import { RedirectReq } from "../types";

interface PublishClickEventRequest {
    shortLinkId: string;
    ip: string;
    data: RedirectReq;
}

class ClickEventPublisherService {
    async publish({
                      shortLinkId,
                      ip,
                      data,
                  }: PublishClickEventRequest): Promise<void> {

        const event = {
            eventId: uuidv4(),
            shortLinkId,
            ip,
            data,
            timestamp: Date.now(),
        };

        // persist event in outbox
        await outboxRepository.create({
            eventType: "url-click",
            payload: event,
            status: "pending",
        });

        // publish to kafka
        kafkaCircuitBreaker
            .execute(async () => {
                await kafkaProducer.sendMessage(
                    KafkaTopics.URL_CLICKS,
                    shortLinkId,
                    event,
                    "redirect-api"
                );
                await outboxRepository.markPublished(event.eventId);
            })
            .catch((error) => {
                logger.warn(
                    {
                        eventId: event.eventId,
                        error,
                    },
                    "Kafka unavailable. Event remains in Outbox for retry."
                );
            });
    }
}

export const clickEventPublisher = new ClickEventPublisherService();