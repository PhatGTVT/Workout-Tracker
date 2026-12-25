export interface ReportRow {
  workoutId: string;
  exerciseId: string;
  name: string;
  sets: number;
  repetitions: number;
  weightKg: number;
}

interface ExerciseProgress {
  exerciseId: string;
  name: string;
  sessions: number;
  totalSets: number;
  totalRepetitions: number;
  maxWeightKg: number;
  totalVolumeKg: number;
}

export function buildReport(
  rows: ReportRow[],
  from: string | null,
  to: string | null
) {
  const byExercise = new Map<string, ExerciseProgress & { workouts: Set<string> }>();

  for (const row of rows) {
    const current = byExercise.get(row.exerciseId) ?? {
      exerciseId: row.exerciseId,
      name: row.name,
      sessions: 0,
      totalSets: 0,
      totalRepetitions: 0,
      maxWeightKg: 0,
      totalVolumeKg: 0,
      workouts: new Set<string>(),
    };
    current.workouts.add(row.workoutId);
    current.sessions = current.workouts.size;
    current.totalSets += row.sets;
    current.totalRepetitions += row.sets * row.repetitions;
    current.maxWeightKg = Math.max(current.maxWeightKg, row.weightKg);
    current.totalVolumeKg += row.sets * row.repetitions * row.weightKg;
    byExercise.set(row.exerciseId, current);
  }

  const exercises: ExerciseProgress[] = [...byExercise.values()]
    .map(({ workouts, ...progress }) => {
      void workouts;
      return progress;
    })
    .sort((a, b) => b.totalVolumeKg - a.totalVolumeKg);

  return {
    from,
    to,
    completedWorkouts: new Set(rows.map((row) => row.workoutId)).size,
    totalSets: exercises.reduce((sum, e) => sum + e.totalSets, 0),
    totalRepetitions: exercises.reduce((sum, e) => sum + e.totalRepetitions, 0),
    totalVolumeKg: exercises.reduce((sum, e) => sum + e.totalVolumeKg, 0),
    exercises,
  };
}