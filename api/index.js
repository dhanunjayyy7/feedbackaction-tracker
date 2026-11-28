// Vercel serverless entry. Ensures the DB connection is ready (cached across
// invocations) before handing the request to the Express app. No app.listen here.
require('dotenv').config();
const app = require('../src/app');
const connectDB = require('../src/config/db');

module.exports = async (req, res) => {
  try {
    await connectDB();
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: 'Database connection failed' }));
    return;
  }
  return app(req, res);
};
