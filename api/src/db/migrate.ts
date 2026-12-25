import path from "node:path";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db, pool } from "./client";

migrate(db, { migrationsFolder: path.join(__dirname, "..", "..", "drizzle") })
  .then(() => console.log("Migrate xong"))
  .finally(() => pool.end());