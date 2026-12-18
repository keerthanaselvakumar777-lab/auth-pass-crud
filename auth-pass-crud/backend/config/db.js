const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const mongoose = require('mongoose');
require('dotenv').config()
/**
 * Connects to MongoDB using Mongoose.
 * Uses MONGO_URI from environment variables.
 */
const connectDB = async (mongoUri) => {
  const uri = mongoUri || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/passport_management';
  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};

module.exports = connectDB;
