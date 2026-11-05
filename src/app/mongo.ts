import { MongoClient } from "mongodb";
import { Logger } from "commandkit/logger";

const uri = process.env.MONGO_URL;
if (!uri) {
  Logger.error("MONGO_URL is not defined");
  throw new Error("MONGO_URL is not defined");
}

const mongoClient = new MongoClient(uri, {
  serverSelectionTimeoutMS: 10_000,
  connectTimeoutMS: 10_000,
});

let connectionPromise: Promise<MongoClient> | undefined;

export default async function connectMongo(): Promise<MongoClient> {
  if (!connectionPromise) {
    connectionPromise = mongoClient
      .connect()
      .then((client) => {
        Logger.info("🔌 Connected to MongoDB");
        return client;
      })
      .catch((error) => {
        Logger.error(`MongoDB connection failed ${error}`);
        throw error;
      });
  }
  return connectionPromise;
}

export { mongoClient };
