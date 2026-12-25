import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { createWorkoutSchema, updateWorkoutSchema } from "./workout-schema";

const valid = {
  title: "Ngày chân",
  scheduledAt: "2026-12-01T07:00:00+07:00",
  exercises: [
    {
      exerciseId: "11111111-1111-4111-8111-111111111111",
      sets: 3,
      repetitions: 10,
      weightKg: 40,
    },
  ],
};

describe("createWorkoutSchema", () => {
  test("nhận dữ liệu hợp lệ, comment mặc định rỗng", () => {
    const result = createWorkoutSchema.parse(valid);
    assert.equal(result.comment, "");
  });

  test("từ chối khi không có bài tập nào", () => {
    const result = createWorkoutSchema.safeParse({ ...valid, exercises: [] });
    assert.equal(result.success, false);
  });

  test("từ chối số hiệp bằng 0", () => {
    const result = createWorkoutSchema.safeParse({
      ...valid,
      exercises: [{ ...valid.exercises[0], sets: 0 }],
    });
    assert.equal(result.success, false);
  });

  test("từ chối ngày giờ không có múi giờ", () => {
    const result = createWorkoutSchema.safeParse({
      ...valid,
      scheduledAt: "2026-12-01T07:00:00",
    });
    assert.equal(result.success, false);
  });

  test("weightKg mặc định 0 khi bỏ trống", () => {
    const result = createWorkoutSchema.parse({
      ...valid,
      exercises: [{ exerciseId: valid.exercises[0].exerciseId, sets: 3, repetitions: 10 }],
    });
    assert.equal(result.exercises[0].weightKg, 0);
  });
});

describe("updateWorkoutSchema", () => {
  test("nhận status completed", () => {
    assert.equal(
      updateWorkoutSchema.safeParse({ ...valid, status: "completed" }).success,
      true
    );
  });

  test("từ chối status lạ", () => {
    assert.equal(
      updateWorkoutSchema.safeParse({ ...valid, status: "done" }).success,
      false
    );
  });
});