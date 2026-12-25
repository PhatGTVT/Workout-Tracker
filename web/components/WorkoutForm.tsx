"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import type { WorkoutFormState } from "@/app/actions/workouts";
import { Field, inputClass } from "@/components/Field";
import { fromDatetimeLocal, toDatetimeLocal } from "@/lib/format";
import { formatZodErrors, workoutFormSchema, type FieldErrors } from "@/lib/schemas";
import type { Exercise, Workout, WorkoutPayload } from "@/lib/types";

interface Row {
  key: number;
  exerciseId: string;
  sets: string;
  repetitions: string;
  weightKg: string;
}

interface WorkoutFormProps {
  exercises: Exercise[];
  initial?: Workout;
  action: (state: WorkoutFormState, payload: WorkoutPayload) => Promise<WorkoutFormState>;
}

let nextKey = 0;

function newRow(values?: Partial<Row>): Row {
  nextKey += 1;
  return { key: nextKey, exerciseId: "", sets: "3", repetitions: "10", weightKg: "0", ...values };
}

export function WorkoutForm({ exercises, initial, action }: WorkoutFormProps) {
  const [state, submit, pending] = useActionState(action, {});
  const [clientErrors, setClientErrors] = useState<FieldErrors | null>(null);
  const [rows, setRows] = useState<Row[]>(() =>
    initial
      ? initial.exercises.map((e) =>
          newRow({
            exerciseId: e.exerciseId,
            sets: String(e.sets),
            repetitions: String(e.repetitions),
            weightKg: String(e.weightKg),
          })
        )
      : [newRow()]
  );
  const errors = clientErrors ?? state.fieldErrors ?? {};

  function updateRow(key: number, field: keyof Omit<Row, "key">, value: string) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, [field]: value } : row)));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const parsed = workoutFormSchema.safeParse({
      title: data.get("title"),
      comment: data.get("comment"),
      scheduledAt: data.get("scheduledAt"),
      status: data.get("status") ?? undefined,
      exercises: rows.map(({ exerciseId, sets, repetitions, weightKg }) => ({ exerciseId, sets, repetitions, weightKg })),
    });
    if (!parsed.success) {
      setClientErrors(formatZodErrors(parsed.error.issues));
      return;
    }
    setClientErrors(null);
    const payload = { ...parsed.data, scheduledAt: fromDatetimeLocal(parsed.data.scheduledAt) };
    startTransition(() => submit(payload));
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      <Field label="Tiêu đề" errors={errors.title}>
        <input name="title" defaultValue={initial?.title} className={inputClass} />
      </Field>
      <Field label="Ngày giờ tập" errors={errors.scheduledAt}>
        <input
          name="scheduledAt"
          type="datetime-local"
          defaultValue={initial ? toDatetimeLocal(initial.scheduledAt) : undefined}
          className={inputClass}
        />
      </Field>
      {initial && (
        <Field label="Trạng thái" errors={errors.status}>
          <select name="status" defaultValue={initial.status} className={inputClass}>
            <option value="pending">Sắp tới</option>
            <option value="completed">Đã tập</option>
          </select>
        </Field>
      )}
      <Field label="Ghi chú" errors={errors.comment}>
        <textarea name="comment" defaultValue={initial?.comment} className={inputClass} />
      </Field>

      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium">Bài tập</legend>
        {errors.exercises?.map((m) => (
          <p key={m} role="alert" className="text-sm text-red-600">{m}</p>
        ))}
        {rows.map((row, index) => (
          <div key={row.key} className="grid grid-cols-[2fr_1fr_1fr_1fr_auto] items-start gap-2">
            <Field label="Bài" errors={errors[`exercises.${index}.exerciseId`]}>
              <select value={row.exerciseId} onChange={(e) => updateRow(row.key, "exerciseId", e.target.value)} className={inputClass}>
                <option value="">-- chọn --</option>
                {exercises.map((e) => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Hiệp" errors={errors[`exercises.${index}.sets`]}>
              <input type="number" value={row.sets} onChange={(e) => updateRow(row.key, "sets", e.target.value)} className={inputClass} />
            </Field>
            <Field label="Lần" errors={errors[`exercises.${index}.repetitions`]}>
              <input type="number" value={row.repetitions} onChange={(e) => updateRow(row.key, "repetitions", e.target.value)} className={inputClass} />
            </Field>
            <Field label="Tạ (kg)" errors={errors[`exercises.${index}.weightKg`]}>
              <input type="number" step="0.5" value={row.weightKg} onChange={(e) => updateRow(row.key, "weightKg", e.target.value)} className={inputClass} />
            </Field>
            <button
              type="button"
              disabled={rows.length === 1}
              onClick={() => setRows((current) => current.filter((r) => r.key !== row.key))}
              className="mt-6 rounded border px-2 py-2 text-sm disabled:opacity-40"
            >
              Xoá dòng
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setRows((current) => [...current, newRow()])}
          className="self-start rounded border px-3 py-1 text-sm"
        >
          Thêm bài
        </button>
      </fieldset>

      {state.error && !clientErrors && (
        <p role="alert" className="text-sm text-red-600">{state.error}</p>
      )}
      <button type="submit" disabled={pending} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
        {pending ? "Đang lưu…" : "Lưu workout"}
      </button>
    </form>
  );
}