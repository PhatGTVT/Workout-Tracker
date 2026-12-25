import { asc } from "drizzle-orm";
import { db } from "./client";
import { exercises } from "./schema";

export type DbExercise = typeof exercises.$inferSelect;

export async function listExercises(): Promise<DbExercise[]> {
  return db.select().from(exercises).orderBy(asc(exercises.name));
}