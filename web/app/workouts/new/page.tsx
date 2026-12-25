import Link from "next/link";
import { createWorkoutAction } from "@/app/actions/workouts";
import { WorkoutForm } from "@/components/WorkoutForm";
import { apiFetch } from "@/lib/api";
import type { Exercise } from "@/lib/types";

export default async function NewWorkoutPage() {
  const result = await apiFetch<{ data: Exercise[] }>("/exercises");

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-6">
      <Link href="/" className="underline">← Danh sách</Link>
      <h1 className="text-2xl font-semibold">Tạo workout</h1>
      {result.ok ? (
        <WorkoutForm exercises={result.data.data} action={createWorkoutAction} />
      ) : (
        <p role="alert" className="text-red-600">{result.data.error}</p>
      )}
    </main>
  );
}