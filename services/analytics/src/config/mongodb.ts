import mongoose from "mongoose";
import dns from "dns";
import logger from "../utils/logger";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import dotenv from 'dotenv'
dotenv.config()

// Connect to MongoDB
export async function connectToMongoDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    logger.info("Successfully connected to MongoDB!");
    return mongoose;
  } catch (err:any) {
    logger.error("Failed to connect to MongoDB", err);
  }
}

// Disconnect from MongoDB
export async function disconnectFromMongoDB() {
  await mongoose.connection.close();
  logger.info("Disconnected from MongoDB");
}