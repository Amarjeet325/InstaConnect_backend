const mongoose = require('mongoose');
const env = require('./env');
const logger = require('./logger');

const connectDB = async (uri = env.mongoUri) => {
  if (!uri) {
    throw new Error('MONGO_URI is not configured');
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri.trim(), {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000
  });

  logger.info('MongoDB connected successfully');
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    logger.info('MongoDB connection closed');
  }
};

const isDbConnected = () => mongoose.connection.readyState === 1;

module.exports = { connectDB, disconnectDB, isDbConnected };
