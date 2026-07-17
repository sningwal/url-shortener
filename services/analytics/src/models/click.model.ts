import mongoose, { Document } from "mongoose";

export interface IClick extends Document {
  event_id: string;
  short_link_id: string;
  ip_address: string;
  country: string;
  referrer?: string;
  is_unique: boolean;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  device: {
    user_agent: string;
    device_type: string;
    language: string;
    platform: string;
    resolution: string;
    timezone: string;
  };
  created_at: Date;
}

const clickSchema = new mongoose.Schema<IClick>(
  {
    event_id: { type: String, required: true },
    short_link_id: { type: String, required: true },
    ip_address: { type: String, required: true },
    country: { type: String, required: false, default: '' },
    referrer: { type: String, required: false, default: '' },
    is_unique: { type: Boolean, required: true, default: true },
    utm_source: { type: String, required: false, default: '' },
    utm_medium: { type: String, required: false, default: '' },
    utm_campaign: { type: String, required: false, default: '' },
    device: {
      user_agent: { type: String, required: false, default: '' },
      device_type: { type: String, required: false, enum: ['desktop', 'mobile', 'tablet', 'unknown'], default: 'unknown' },
      language: { type: String, required: false, default: '' },
      platform: { type: String, required: false, default: '' },
      resolution: { type: String, required: false, default: '' },
      timezone: { type: String, required: false, default: '' }
    },
    created_at: { type: Date, required: true, default: Date.now }
  },
  {
    timestamps: false,
    collection: 'clicks'
  }
);

// Indexes
clickSchema.index({ event_id: 1 }, { unique: true });
clickSchema.index({ short_link_id: 1 });
clickSchema.index({ ip_address: 1 });
clickSchema.index({ created_at: -1 });
clickSchema.index({ short_link_id: 1, created_at: -1 });
clickSchema.index({ 'device.device_type': 1 });
clickSchema.index({ 'device.platform': 1 });

export const ClickModel = mongoose.model<IClick>('Click', clickSchema);
