const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

// Ensure .env is loaded regardless of current working directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

let mongoMemoryServer = null;

const connectDB = async () => {
  const primaryUri = process.env.MONGO_URI;

  if (primaryUri) {
    try {
      const conn = await mongoose.connect(primaryUri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`[MongoDB Connected]: ${conn.connection.host}`);
      return conn;
    } catch (error) {
      console.warn(`[MongoDB Primary Connection Failed]: ${error.message}`);
      console.log(`[MongoDB Auto-Fallback]: Launching In-Memory MongoDB Server...`);
    }
  } else {
    console.warn(`[MongoDB Warning]: MONGO_URI is not defined in environment.`);
    console.log(`[MongoDB Auto-Fallback]: Launching In-Memory MongoDB Server...`);
  }

  // Fallback to In-Memory MongoDB Server if primary connection fails or is missing
  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongoMemoryServer = await MongoMemoryServer.create();
    const inMemoryUri = mongoMemoryServer.getUri();

    const conn = await mongoose.connect(inMemoryUri);
    console.log(`==================================================`);
    console.log(`[MongoDB Connected]: In-Memory Database Ready!`);
    console.log(` URI: ${inMemoryUri}`);
    console.log(`==================================================`);
    return conn;
  } catch (memError) {
    console.error(`[MongoDB In-Memory Fallback Error]: ${memError.message}`);
  }
};

module.exports = connectDB;