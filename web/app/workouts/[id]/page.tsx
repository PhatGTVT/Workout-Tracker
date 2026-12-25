import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteWorkoutAction, updateWorkoutAction } from "@/app/actions/workouts";
import { WorkoutForm } from "@/components/WorkoutForm";
import { apiFetch } from "@/lib/api";
import type { Exercise, Workout } from "@/lib/types";

export default async function WorkoutPage({ params }: PageProps<"/workouts/[id]">) {
  const { id } = await params;
  const [workout, exercises] = await Promise.all([
    apiFetch<Workout>(`/workouts/${encodeURIComponent(id)}`),
    apiFetch<{ data: Exercise[] }>("/exercises"),
  ]);
  if (workout.status === 404 || workout.status === 403) notFound();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-6">
      <Link href="/" className="underline">← Danh sách</Link>
      <h1 className="text-2xl font-semibold">Sửa workout</h1>
      {workout.ok && exercises.ok ? (
        <>
          <WorkoutForm
            exercises={exercises.data.data}
            initial={workout.data}
            action={updateWorkoutAction.bind(null, id)}
          />
          <form action={deleteWorkoutAction.bind(null, id)}>
            <button className="rounded border border-red-600 px-3 py-2 text-red-600">Xoá workout</button>
          </form>
        </>
      ) : (
        <p role="alert" className="text-red-600">
          {!workout.ok ? workout.data.error : !exercises.ok ? exercises.data.error : ""}
        </p>
      )}
    </main>
  );
}