const mongoose = require("mongoose");
require("dotenv").config(); // Load environment variables from a local .env file

const connectDB = async () => {
  try {
    const connString = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/flowboard";
    
    // Set Mongoose connection options with a 2-second timeout
    const conn = await mongoose.connect(connString, {
      serverSelectionTimeoutMS: 2000
    });
    
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.warn("Backend server is running in degraded offline-database mode.");
  }
};

module.exports = connectDB;
