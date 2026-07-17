import mongoose from "mongoose";
import dns from "dns";
import { env } from "./env";
import logger from "../observability/logging/logger";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

export async function connectToMongoDB(): Promise<typeof mongoose> {
  try {
    await mongoose.connect(env.MONGODB_URI);
    logger.info("Successfully connected to MongoDB!.");
    return mongoose;
  } catch (error) {
    logger.error({ err: error }, "Failed to connect to MongoDB!.");
    process.exit(1);
  }
}
export async function disconnectFromMongoDB(): Promise<void> {
  await mongoose.connection.close();
  logger.info("Disconnected from MongoDB");
}