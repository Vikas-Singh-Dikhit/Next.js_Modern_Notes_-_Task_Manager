import mongoose from "mongoose";

declare global {
  var mongooseConnection:
    | {
        conn: typeof mongoose | null;
        promise: Promise<typeof mongoose> | null;
      }
    | undefined;
}

const MONGODB_URI = process.env.MONGODB_URI;

if (!global.mongooseConnection) {
  global.mongooseConnection = { conn: null, promise: null };
}

export function isMongoConfigured() {
  return Boolean(MONGODB_URI);
}

export async function connectToDatabase() {
  if (!MONGODB_URI) {
    throw new Error("Missing MONGODB_URI environment variable.");
  }

  if (global.mongooseConnection?.conn) {
    return global.mongooseConnection.conn;
  }

  if (!global.mongooseConnection?.promise) {
    global.mongooseConnection!.promise = mongoose.connect(MONGODB_URI, {
      dbName: "quicknotes",
      bufferCommands: false,
    });
  }

  global.mongooseConnection!.conn = await global.mongooseConnection!.promise;
  return global.mongooseConnection!.conn;
}
