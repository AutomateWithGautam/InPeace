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
  // Don't throw at import time: builds (e.g. Vercel previews) collect page data
  // without env vars. Anything that actually needs the DB will reject instead.
  clientPromise = Promise.reject(
    new Error("Please add your MongoDB URI to .env.local")
  );
  clientPromise.catch(() => {});
} else if (process.env.NODE_ENV === "development") {
  // In development mode, use a global variable to preserve the MongoDB client across module reloads.
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(uri);
  clientPromise = client.connect();
}

export default clientPromise;