import mongoose from "mongoose";
import {ShortenReq} from "../types";

const shortnerUrlSchema = new mongoose.Schema<ShortenReq>(
  {
    original_url: { type: String, required: true },
    slug: { type: String, required: false , index: { unique: true, sparse: true }},
    utm_source: { type: String, required: false },
    utm_medium: { type: String, required: false },
    utm_campaign: { type: String, required: false },
    user_id: { type: String, required: false },
    is_active: { type: Boolean, default: true }
  },
  {
    timestamps: true,
  }
);

export const ShortnerUrlModel = mongoose.model<ShortenReq>("Url", shortnerUrlSchema);