import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { pool } from "../db/client";
import { EXERCISES_CACHE_KEY } from "../lib/cache-keys";
import { redis } from "../lib/redis";
import { api } from "./helpers";

describe("exercises API", () => {
  it("GET /exercises trả 200 và đủ bài tập của seeder", async () => {
    const res = await api().get("/exercises");
    assert.equal(res.status, 200);
    assert.ok(res.body.data.length >= 15);
    assert.ok(res.body.data[0].name);
    assert.ok(res.body.data[0].muscleGroup);
  });

  it("sau lần gọi đầu, danh sách nằm trong Redis có TTL", async () => {
    await redis.del(EXERCISES_CACHE_KEY);
    await api().get("/exercises");
    const ttl = await redis.ttl(EXERCISES_CACHE_KEY);
    const maxTtl = Number(process.env.EXERCISES_CACHE_TTL_SECONDS ?? 3600);
    assert.ok(ttl > 0 && ttl <= maxTtl, `TTL hiện tại: ${ttl}`);
  });
});

after(async () => {
  await pool.end();
  await redis.quit();
});