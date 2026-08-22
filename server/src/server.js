require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');
const { seedDefaultAdmin } = require('./controllers/authController');

const PORT = process.env.PORT || 5000;

// Start Server
const startServer = async () => {
  try {
    await connectDB();
    await seedDefaultAdmin();

    const server = app.listen(PORT, () => {
      console.log(`==================================================`);
      console.log(` CampusConnect Backend Server running on port ${PORT}`);
      console.log(` Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(` API Endpoint: http://localhost:${PORT}/api/health`);
      console.log(` Allowed Client URLs: ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
      console.log(`==================================================`);
    });

    // Graceful Shutdown Handling
    const handleShutdown = (signal) => {
      console.log(`\n[${signal}] Received shutdown signal. Closing server...`);
      server.close(() => {
        console.log('[Server Closed] Cleaned up connections.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => handleShutdown('SIGTERM'));
    process.on('SIGINT', () => handleShutdown('SIGINT'));
  } catch (error) {
    console.error('[Server Startup Failure]:', error.message);
    process.exit(1);
  }
};

startServer();