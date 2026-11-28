require('dotenv').config();
const mongoose = require('mongoose');
const dns = require('node:dns');
const { seedDatabase } = require('./seedData');

try {
  dns.setServers(['1.1.1.1', '1.0.0.1', '8.8.8.8', '8.8.4.4']);
} catch (e) {
  // Non-fatal.
}

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.DB_NAME || 'feedbackaction'
  });
  console.log(`Connected to MongoDB (db: ${mongoose.connection.name})`);

  const result = await seedDatabase();

  console.log('\n--- Seed Complete ---');
  console.log(`Users: ${result.users}`);
  console.log(`Feedbacks: ${result.feedbacks}`);
  console.log(`Actions: ${result.actions}`);
  console.log('\nLogin credentials:');
  console.log('  Admin:    admin@feedbackaction.com / admin123');
  console.log('  TeamLead: sarah@feedbackaction.com / password123');
  console.log('  Member:   emily@feedbackaction.com / password123');

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
