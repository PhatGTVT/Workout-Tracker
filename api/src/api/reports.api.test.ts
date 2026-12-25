import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { pool } from "../db/client";
import { redis } from "../lib/redis";
import { api, registerUser } from "./helpers";

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

let exerciseId = "";

async function createWorkout(token: string, title: string, scheduledAt: string) {
  const res = await api()
    .post("/workouts")
    .set(auth(token))
    .send({
      title,
      scheduledAt,
      exercises: [{ exerciseId, sets: 3, repetitions: 10, weightKg: 20 }],
    });
  return res.body as { id: string; title: string; scheduledAt: string };
}

async function complete(token: string, workout: { id: string; title: string; scheduledAt: string }) {
  await api()
    .put(`/workouts/${workout.id}`)
    .set(auth(token))
    .send({
      title: workout.title,
      scheduledAt: workout.scheduledAt,
      status: "completed",
      exercises: [{ exerciseId, sets: 3, repetitions: 10, weightKg: 20 }],
    });
}

describe("danh sách workout và báo cáo", () => {
  before(async () => {
    const res = await api().get("/exercises");
    exerciseId = res.body.data[0].id;
  });

  it("pending sắp theo ngày giờ tăng dần, phân trang đúng", async () => {
    const user = await registerUser();
    await createWorkout(user.token, "Thứ ba", "2030-03-03T07:00:00Z");
    await createWorkout(user.token, "Thứ nhất", "2030-03-01T07:00:00Z");
    await createWorkout(user.token, "Thứ hai", "2030-03-02T07:00:00Z");

    const all = await api().get("/workouts").set(auth(user.token));
    assert.equal(all.status, 200);
    assert.deepEqual(
      all.body.data.map((w: { title: string }) => w.title),
      ["Thứ nhất", "Thứ hai", "Thứ ba"]
    );

    const page2 = await api()
      .get("/workouts?status=pending&limit=1&page=2")
      .set(auth(user.token));
    assert.equal(page2.body.data.length, 1);
    assert.equal(page2.body.data[0].title, "Thứ hai");
    assert.equal(page2.body.total, 3);
  });

  it("status lạ trả 400", async () => {
    const user = await registerUser();
    const res = await api().get("/workouts?status=abc").set(auth(user.token));
    assert.equal(res.status, 400);
  });

  it("báo cáo chỉ đếm workout completed của chính user", async () => {
    const a = await registerUser();
    const b = await registerUser();
    const done = await createWorkout(a.token, "Đã tập", "2030-04-01T07:00:00Z");
    await createWorkout(a.token, "Chưa tập", "2030-04-02T07:00:00Z");
    await complete(a.token, done);
    await complete(b.token, await createWorkout(b.token, "Của B", "2030-04-01T07:00:00Z"));

    const res = await api()
      .get("/reports?from=2030-04-01&to=2030-04-30")
      .set(auth(a.token));
    assert.equal(res.status, 200);
    assert.equal(res.body.completedWorkouts, 1);
    assert.equal(res.body.totalVolumeKg, 3 * 10 * 20);
    assert.equal(res.body.exercises[0].sessions, 1);
  });

  it("báo cáo có from sau to trả 400", async () => {
    const user = await registerUser();
    const res = await api()
      .get("/reports?from=2030-05-02&to=2030-05-01")
      .set(auth(user.token));
    assert.equal(res.status, 400);
    assert.ok(res.body.details.to);
  });
});

after(async () => {
  await pool.end();
  await redis.quit();
});