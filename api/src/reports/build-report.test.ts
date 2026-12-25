import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { buildReport } from "./build-report";

const squat = { exerciseId: "e-squat", name: "Squat" };

describe("buildReport", () => {
  test("không có buổi tập nào thì mọi tổng bằng 0", () => {
    assert.deepEqual(buildReport([], null, null), {
      from: null,
      to: null,
      completedWorkouts: 0,
      totalSets: 0,
      totalRepetitions: 0,
      totalVolumeKg: 0,
      exercises: [],
    });
  });

  test("hai buổi cùng một bài: sessions 2, max weight và volume đúng", () => {
    const report = buildReport(
      [
        { workoutId: "w1", ...squat, sets: 3, repetitions: 10, weightKg: 40 },
        { workoutId: "w2", ...squat, sets: 3, repetitions: 8, weightKg: 50 },
      ],
      "2030-01-01",
      "2030-01-31"
    );
    assert.equal(report.completedWorkouts, 2);
    assert.deepEqual(report.exercises, [
      {
        ...squat,
        sessions: 2,
        totalSets: 6,
        totalRepetitions: 54,
        maxWeightKg: 50,
        totalVolumeKg: 3 * 10 * 40 + 3 * 8 * 50,
      },
    ]);
  });

  test("sắp bài tập theo tổng khối lượng giảm dần", () => {
    const report = buildReport(
      [
        { workoutId: "w1", exerciseId: "e-run", name: "Running", sets: 1, repetitions: 1, weightKg: 0 },
        { workoutId: "w1", ...squat, sets: 1, repetitions: 5, weightKg: 60 },
      ],
      null,
      null
    );
    assert.deepEqual(report.exercises.map((e) => e.name), ["Squat", "Running"]);
    assert.equal(report.completedWorkouts, 1);
  });
});