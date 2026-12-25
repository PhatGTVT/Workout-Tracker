import { and, asc, count, desc, eq, gte, inArray, lt } from "drizzle-orm";
import { AppError } from "../errors/app-error";
import type { ReportRow } from "../reports/build-report";
import type {
  CreateWorkoutInput,
  UpdateWorkoutInput,
} from "../schemas/workout-schema";
import { db } from "./client";
import { exercises, workoutExercises, workouts } from "./schema";

export type DbWorkout = typeof workouts.$inferSelect;

export type WorkoutItem = ReportRow;

interface ListWorkoutsInput {
  userId: string;
  status: "pending" | "completed";
  page: number;
  limit: number;
}

interface CompletedRowsInput {
  userId: string;
  from?: string;
  to?: string;
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function toWorkoutResponse(workout: DbWorkout, items: WorkoutItem[]) {
  return {
    id: workout.id,
    title: workout.title,
    comment: workout.comment,
    scheduledAt: workout.scheduledAt.toISOString(),
    status: workout.status,
    exercises: items.map((item) => ({
      exerciseId: item.exerciseId,
      name: item.name,
      sets: item.sets,
      repetitions: item.repetitions,
      weightKg: item.weightKg,
    })),
  };
}

async function assertExercisesExist(ids: string[]) {
  const unique = [...new Set(ids)];
  const found = await db
    .select({ id: exercises.id })
    .from(exercises)
    .where(inArray(exercises.id, unique));
  const foundIds = new Set(found.map((row) => row.id));
  const missing = unique.filter((id) => !foundIds.has(id));
  if (missing.length > 0) {
    throw new AppError(400, "Dữ liệu workout không hợp lệ", {
      exercises: missing.map((id) => `Bài tập không tồn tại: ${id}`),
    });
  }
}

async function insertItems(
  tx: Tx,
  workoutId: string,
  items: CreateWorkoutInput["exercises"]
) {
  await tx.insert(workoutExercises).values(
    items.map((item, index) => ({ ...item, workoutId, position: index }))
  );
}

export async function findWorkoutItems(
  workoutIds: string[]
): Promise<WorkoutItem[]> {
  if (workoutIds.length === 0) return [];
  return db
    .select({
      workoutId: workoutExercises.workoutId,
      exerciseId: workoutExercises.exerciseId,
      name: exercises.name,
      sets: workoutExercises.sets,
      repetitions: workoutExercises.repetitions,
      weightKg: workoutExercises.weightKg,
    })
    .from(workoutExercises)
    .innerJoin(exercises, eq(workoutExercises.exerciseId, exercises.id))
    .where(inArray(workoutExercises.workoutId, workoutIds))
    .orderBy(asc(workoutExercises.position));
}

export async function createWorkout(
  userId: string,
  input: CreateWorkoutInput
): Promise<string> {
  await assertExercisesExist(input.exercises.map((item) => item.exerciseId));
  return db.transaction(async (tx) => {
    const [workout] = await tx
      .insert(workouts)
      .values({
        userId,
        title: input.title,
        comment: input.comment,
        scheduledAt: new Date(input.scheduledAt),
      })
      .returning({ id: workouts.id });
    await insertItems(tx, workout.id, input.exercises);
    return workout.id;
  });
}

export async function findWorkoutById(
  id: string
): Promise<DbWorkout | undefined> {
  if (!UUID_PATTERN.test(id)) return undefined;
  const [workout] = await db
    .select()
    .from(workouts)
    .where(eq(workouts.id, id))
    .limit(1);
  return workout;
}

export async function replaceWorkout(
  id: string,
  input: UpdateWorkoutInput
): Promise<void> {
  await assertExercisesExist(input.exercises.map((item) => item.exerciseId));
  await db.transaction(async (tx) => {
    await tx
      .update(workouts)
      .set({
        title: input.title,
        comment: input.comment,
        scheduledAt: new Date(input.scheduledAt),
        ...(input.status ? { status: input.status } : {}),
        updatedAt: new Date(),
      })
      .where(eq(workouts.id, id));
    await tx.delete(workoutExercises).where(eq(workoutExercises.workoutId, id));
    await insertItems(tx, id, input.exercises);
  });
}

export async function deleteWorkout(id: string): Promise<void> {
  await db.delete(workouts).where(eq(workouts.id, id));
}

export async function listWorkouts(input: ListWorkoutsInput) {
  const where = and(
    eq(workouts.userId, input.userId),
    eq(workouts.status, input.status)
  );
  const order = input.status === "pending" ? asc : desc;

  const [rows, [{ total }]] = await Promise.all([
    db
      .select()
      .from(workouts)
      .where(where)
      .orderBy(order(workouts.scheduledAt), asc(workouts.id))
      .limit(input.limit)
      .offset((input.page - 1) * input.limit),
    db.select({ total: count() }).from(workouts).where(where),
  ]);

  const items = await findWorkoutItems(rows.map((w) => w.id));
  const data = rows.map((workout) =>
    toWorkoutResponse(
      workout,
      items.filter((item) => item.workoutId === workout.id)
    )
  );
  return { data, total };
}

function nextDay(date: string): Date {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + 1);
  return day;
}

export async function listCompletedRows(
  input: CompletedRowsInput
): Promise<ReportRow[]> {
  return db
    .select({
      workoutId: workoutExercises.workoutId,
      exerciseId: workoutExercises.exerciseId,
      name: exercises.name,
      sets: workoutExercises.sets,
      repetitions: workoutExercises.repetitions,
      weightKg: workoutExercises.weightKg,
    })
    .from(workoutExercises)
    .innerJoin(workouts, eq(workoutExercises.workoutId, workouts.id))
    .innerJoin(exercises, eq(workoutExercises.exerciseId, exercises.id))
    .where(
      and(
        eq(workouts.userId, input.userId),
        eq(workouts.status, "completed"),
        input.from
          ? gte(workouts.scheduledAt, new Date(`${input.from}T00:00:00Z`))
          : undefined,
        input.to ? lt(workouts.scheduledAt, nextDay(input.to)) : undefined
      )
    );
}