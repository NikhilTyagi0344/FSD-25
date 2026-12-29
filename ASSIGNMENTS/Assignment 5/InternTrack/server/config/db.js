import mongoose from 'mongoose';
import { env } from './env.js';

let gridFSBucket = null;

/**
 * Connect to MongoDB and initialize the GridFS bucket used for persistent PDF resume storage.
 */
export async function connectDatabase(uri = env.MONGO_URI) {
  if (mongoose.connection.readyState === 1 && gridFSBucket) {
    return mongoose.connection;
  }

  await mongoose.connect(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
  });

  gridFSBucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: 'resumes',
  });

  return mongoose.connection;
}

export function getGridFSBucket() {
  if (!gridFSBucket) {
    if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
      throw new Error('Database must be connected before accessing GridFS bucket.');
    }
    gridFSBucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: 'resumes',
    });
  }
  return gridFSBucket;
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

export async function disconnectDatabase() {
  gridFSBucket = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
