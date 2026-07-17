import mongoose from 'mongoose';

const outboxSchema = new mongoose.Schema({
  eventType: {
    type: String,
    required: true,
    enum: ['url-click']
  },
  payload: {
    type: Object,
    required: true
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'published', 'failed'],
    default: 'pending'
  },
  retryCount: {
    type: Number,
    default: 0
  },
  error: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  publishedAt: {
    type: Date
  }
});

outboxSchema.index({ status: 1, createdAt: 1 });
outboxSchema.index({ eventType: 1 });

export const OutboxModel = mongoose.model('Outbox', outboxSchema);
