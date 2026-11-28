const mongoose = require('mongoose');

// Cache across reloads / serverless invocations so we reuse one connection + one
// in-memory server instance.
let cached = global._mongoose;
if (!cached) {
  cached = global._mongoose = { conn: null, promise: null, mem: null };
}

async function resolveUri() {
  const useReal = process.env.MONGODB_URI && process.env.USE_MEMORY_DB !== 'true';
  if (useReal) return process.env.MONGODB_URI;

  // In-memory MongoDB: no external database or secrets required.
  const { MongoMemoryServer } = require('mongodb-memory-server');
  if (!cached.mem) {
    cached.mem = await MongoMemoryServer.create();
  }
  return cached.mem.getUri();
}

const connectDB = async () => {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = (async () => {
      const uri = await resolveUri();
      const m = await mongoose.connect(uri, {
        dbName: process.env.DB_NAME || 'feedbackaction',
        serverSelectionTimeoutMS: 15000
      });
      console.log(`MongoDB connected (${cached.mem ? 'in-memory' : 'external'}, db: ${m.connection.name})`);
      if (process.env.ALLOW_SEED !== 'false') {
        try {
          const { seedIfEmpty } = require('../utils/seedData');
          const res = await seedIfEmpty();
          if (res.seeded) {
            console.log(`Auto-seeded: ${res.users} users, ${res.feedbacks} feedback, ${res.actions} actions`);
          }
        } catch (e) {
          console.error('Auto-seed skipped:', e.message);
        }
      }
      return m;
    })();
  }

  cached.conn = await cached.promise;
  return cached.conn;
};

module.exports = connectDB;
