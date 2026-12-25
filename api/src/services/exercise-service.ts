import { listExercises, type DbExercise } from "../db/exercise-repository";
import { EXERCISES_CACHE_KEY } from "../lib/cache-keys";
import { redis } from "../lib/redis";

const ttlSeconds = Number(process.env.EXERCISES_CACHE_TTL_SECONDS ?? 3600);

export async function getExercises(): Promise<DbExercise[]> {
  try {
    const cached = await redis.get(EXERCISES_CACHE_KEY);
    if (cached) return JSON.parse(cached) as DbExercise[];
  } catch (error) {
    console.error("Đọc cache bài tập lỗi, đọc thẳng DB:", error);
  }

  const rows = await listExercises();

  try {
    await redis.set(EXERCISES_CACHE_KEY, JSON.stringify(rows), "EX", ttlSeconds);
  } catch (error) {
    console.error("Ghi cache bài tập lỗi:", error);
  }

  return rows;
}