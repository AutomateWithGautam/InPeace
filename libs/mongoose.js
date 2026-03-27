// This is used by cashfree webhook to connect to the MongoDB database.
import mongoose from "mongoose";

const connectMongo = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error(
      "Add the MONGODB_URI environment variable inside .env.local to use mongoose"
    );
  }

  // Check if a connection already exists
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB using Mongoose");
    return mongoose.connection;
  } catch (e) {
    console.error("Mongoose Client Error: " + e.message);
    throw e; // Re-throw the error to handle it in the calling function
  }
};

export default connectMongo;