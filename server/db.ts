import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}

// Create the connection with better error handling
let client: postgres.Sql;
try {
  client = postgres(process.env.DATABASE_URL);
} catch (error) {
  console.error("Failed to connect to database:", error);
  throw error;
}

// Create the database instance
export const db = drizzle(client, { schema });