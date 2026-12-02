// This is used to connect to the MongoDB database for the Next.js application.
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  console.group("⚠️ MONGODB_URI missing from .env");
  console.error(
    "It's not mandatory but a database is required for Magic Links."
  );
  console.error(
    "If you don't need it, remove the code from /libs/next-auth.js (see connectMongo())"
  );
  console.groupEnd();
}

let client;
let clientPromise;

if (!uri) {
  // Don't crash at import: `next build` loads this module to collect page data, and a
  // build (e.g. a Vercel preview without DB settings) shouldn't fail because of it.
  // Anything that actually needs the database still gets this error when it uses it.
  clientPromise = Promise.reject(new Error("Please add your MongoDB URI to .env.local"));
  clientPromise.catch(() => {}); // handled where it's awaited
} else if (process.env.NODE_ENV === "development") {
  // In development mode, use a global variable to preserve the MongoDB client across module reloads.
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri); // Remove deprecated options
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  // In production mode, create a new MongoDB client.
  client = new MongoClient(uri); // Remove deprecated options
  clientPromise = client.connect();
}

export default clientPromise;