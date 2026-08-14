const dns = require('dns');
const mongoose = require('mongoose');
const env = require('./env');

// Use Google DNS for MongoDB Atlas SRV resolution
dns.setServers(['8.8.8.8', '8.8.4.4']);

async function connectDB() {
  mongoose.set('strictQuery', true);

  await mongoose.connect(env.mongoUri);

  console.log(`[db] MongoDB connected: ${mongoose.connection.name}`);

  return mongoose.connection;
}

module.exports = { connectDB };