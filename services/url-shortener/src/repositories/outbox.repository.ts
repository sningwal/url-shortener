import { OutboxModel } from "../models/outbox.model";

export async function create(data: any) {
    return OutboxModel.create(data);
}

export async function markPublished(eventId: string) {
    return OutboxModel.updateOne(
        {
            "payload.eventId": eventId,
        },
        {
            $set: {
                status: "published",
                publishedAt: new Date(),
            },
        }
    );
}