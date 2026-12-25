import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { pool } from "../db/client";
import { redis } from "../lib/redis";
import { api, registerUser } from "./helpers";

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

let exerciseIds: string[] = [];

function workoutBody(overrides: Record<string, unknown> = {}) {
  return {
    title: "Ngày ngực",
    scheduledAt: "2030-01-15T07:00:00+07:00",
    exercises: [
      { exerciseId: exerciseIds[0], sets: 3, repetitions: 10, weightKg: 40 },
      { exerciseId: exerciseIds[1], sets: 4, repetitions: 8, weightKg: 0 },
    ],
    ...overrides,
  };
}

async function createWorkout(token: string) {
  const res = await api().post("/workouts").set(auth(token)).send(workoutBody());
  return res.body as { id: string };
}

describe("workouts API", () => {
  before(async () => {
    const res = await api().get("/exercises");
    exerciseIds = res.body.data.map((e: { id: string }) => e.id);
  });

  it("không có token trả 401", async () => {
    const res = await api().post("/workouts").send(workoutBody());
    assert.equal(res.status, 401);
  });

  it("tạo workout hợp lệ trả 201, status pending, giữ thứ tự bài", async () => {
    const user = await registerUser();
    const res = await api().post("/workouts").set(auth(user.token)).send(workoutBody());
    assert.equal(res.status, 201);
    assert.equal(res.body.status, "pending");
    assert.equal(res.body.comment, "");
    assert.equal(res.body.scheduledAt, "2030-01-15T00:00:00.000Z");
    assert.deepEqual(
      res.body.exercises.map((e: { exerciseId: string }) => e.exerciseId),
      [exerciseIds[0], exerciseIds[1]]
    );
  });

  it("thiếu title trả 400 có details.title", async () => {
    const user = await registerUser();
    const res = await api()
      .post("/workouts")
      .set(auth(user.token))
      .send(workoutBody({ title: "" }));
    assert.equal(res.status, 400);
    assert.ok(res.body.details.title);
  });

  it("exerciseId không tồn tại trả 400 có details.exercises", async () => {
    const user = await registerUser();
    const res = await api()
      .post("/workouts")
      .set(auth(user.token))
      .send(
        workoutBody({
          exercises: [
            { exerciseId: "11111111-1111-4111-8111-111111111111", sets: 3, repetitions: 10 },
          ],
        })
      );
    assert.equal(res.status, 400);
    assert.ok(res.body.details.exercises);
  });

  it("user B không xem, sửa, xoá được workout của user A", async () => {
    const a = await registerUser();
    const b = await registerUser();
    const workout = await createWorkout(a.token);
    const get = await api().get(`/workouts/${workout.id}`).set(auth(b.token));
    const put = await api()
      .put(`/workouts/${workout.id}`)
      .set(auth(b.token))
      .send(workoutBody());
    const del = await api().delete(`/workouts/${workout.id}`).set(auth(b.token));
    assert.deepEqual([get.status, put.status, del.status], [403, 403, 403]);
  });

  it("id không tồn tại trả 404", async () => {
    const user = await registerUser();
    const res = await api().get("/workouts/khong-ton-tai").set(auth(user.token));
    assert.equal(res.status, 404);
  });

  it("PUT thêm comment, đổi status completed và thay danh sách bài", async () => {
    const user = await registerUser();
    const workout = await createWorkout(user.token);
    const res = await api()
      .put(`/workouts/${workout.id}`)
      .set(auth(user.token))
      .send(
        workoutBody({
          comment: "Tăng tạ buổi sau",
          status: "completed",
          exercises: [{ exerciseId: exerciseIds[2], sets: 5, repetitions: 5, weightKg: 60 }],
        })
      );
    assert.equal(res.status, 200);
    assert.equal(res.body.comment, "Tăng tạ buổi sau");
    assert.equal(res.body.status, "completed");
    assert.equal(res.body.exercises.length, 1);
    assert.equal(res.body.exercises[0].exerciseId, exerciseIds[2]);
  });

  it("DELETE trả 204, đọc lại trả 404", async () => {
    const user = await registerUser();
    const workout = await createWorkout(user.token);
    const del = await api().delete(`/workouts/${workout.id}`).set(auth(user.token));
    const get = await api().get(`/workouts/${workout.id}`).set(auth(user.token));
    assert.equal(del.status, 204);
    assert.equal(get.status, 404);
  });
});

after(async () => {
  await pool.end();
  await redis.quit();
});