const mongoose = require('mongoose');
const dns = require('node:dns');

// On some Windows setups Node's bundled DNS resolver returns ECONNREFUSED on SRV lookups
// against the system DNS, which breaks `mongodb+srv://` Atlas URIs. Force public resolvers.
try {
  dns.setServers(['1.1.1.1', '1.0.0.1', '8.8.8.8', '8.8.4.4']);
} catch (e) {
  // Non-fatal; the default resolver may still work.
}

// Cache the connection across serverless invocations (and local hot-reloads) so we
// never open a new pool on every request. Stored on globalThis to survive module reloads.
let cached = global._mongoose;
if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

const connectDB = async () => {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI is not set');

    cached.promise = mongoose
      .connect(uri, {
        dbName: process.env.DB_NAME || 'feedbackaction',
        serverSelectionTimeoutMS: 15000
      })
      .then(async (m) => {
        console.log(`MongoDB connected: ${m.connection.host} (db: ${m.connection.name})`);
        if (process.env.ALLOW_SEED !== 'false') {
          try {
            const { seedIfEmpty } = require('../utils/seedData');
            const res = await seedIfEmpty();
            if (res.seeded) {
              console.log(`Auto-seeded empty database: ${res.users} users, ${res.feedbacks} feedback, ${res.actions} actions`);
            }
          } catch (e) {
            console.error('Auto-seed skipped:', e.message);
          }
        }
        return m;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
};

module.exports = connectDB;
