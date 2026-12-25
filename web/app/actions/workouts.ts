"use server";

import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { FieldErrors } from "@/lib/schemas";
import type { Workout, WorkoutPayload } from "@/lib/types";

export interface WorkoutFormState {
  error?: string;
  fieldErrors?: FieldErrors;
}

async function save(
  path: string,
  method: "POST" | "PUT",
  payload: WorkoutPayload
): Promise<WorkoutFormState> {
  const result = await apiFetch<Workout>(path, {
    method,
    body: JSON.stringify(payload),
  });
  if (!result.ok) {
    return { error: result.data.error, fieldErrors: result.data.details };
  }
  redirect(`/?status=${result.data.status}`);
}

export async function createWorkoutAction(
  _state: WorkoutFormState,
  payload: WorkoutPayload
): Promise<WorkoutFormState> {
  return save("/workouts", "POST", payload);
}

export async function updateWorkoutAction(
  id: string,
  _state: WorkoutFormState,
  payload: WorkoutPayload
): Promise<WorkoutFormState> {
  return save(`/workouts/${encodeURIComponent(id)}`, "PUT", payload);
}

export async function deleteWorkoutAction(id: string) {
  const result = await apiFetch<null>(`/workouts/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (!result.ok) {
    throw new Error(result.data.error);
  }
  redirect("/");
}