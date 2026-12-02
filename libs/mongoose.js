// This is used by cashfree webhook to connect to the MongoDB database.
import dns from "node:dns";
import mongoose from "mongoose";

/** Comma-separated DNS servers (e.g. 1.1.1.1,8.8.8.8) before mongodb+srv SRV lookup. */
function applyOptionalMongoDnsServers() {
  const raw = process.env.MONGODB_DNS_SERVERS?.trim();
  if (!raw) return;
  const servers = raw.split(",").map((s) => s.trim()).filter(Boolean);
  if (servers.length) dns.setServers(servers);
}

let connecting = null;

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
  // Several requests can arrive while the first connection is still opening; share it.
  if (connecting) return connecting.then(() => mongoose.connection);

  applyOptionalMongoDnsServers();

  try {
    connecting = mongoose.connect(process.env.MONGODB_URI);
    await connecting;
    connecting = null;
    console.log("Connected to MongoDB using Mongoose");
    return mongoose.connection;
  } catch (e) {
    connecting = null;
    console.error("Mongoose Client Error: " + e.message);
    if (e.code === "EREFUSED" && e.syscall === "querySrv") {
      console.error(
        "[MongoDB] SRV DNS lookup was refused. Add MONGODB_DNS_SERVERS=1.1.1.1,8.8.8.8 to .env.local, or switch MONGODB_URI to Atlas’s standard mongodb://… connection string (no +srv)."
      );
    }
    throw e; // Re-throw the error to handle it in the calling function
  }
};

export default connectMongo;