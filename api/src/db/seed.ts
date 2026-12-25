import { EXERCISES_CACHE_KEY } from "../lib/cache-keys";
import { redis } from "../lib/redis";
import { db, pool } from "./client";
import { exerciseData } from "./exercise-data";
import { exercises } from "./schema";

async function main() {
  const inserted = await db
    .insert(exercises)
    .values([...exerciseData])
    .onConflictDoNothing({ target: exercises.name })
    .returning({ id: exercises.id });

  console.log(`Đã thêm ${inserted.length} bài tập mới`);
  await redis.del(EXERCISES_CACHE_KEY);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
    await redis.quit();
  });