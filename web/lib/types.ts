export type WorkoutStatus = "pending" | "completed";

export interface Exercise {
  id: string;
  name: string;
  description: string;
  category: "cardio" | "strength" | "flexibility";
  muscleGroup: string;
}

export interface WorkoutExercise {
  exerciseId: string;
  name: string;
  sets: number;
  repetitions: number;
  weightKg: number;
}

export interface Workout {
  id: string;
  title: string;
  comment: string;
  scheduledAt: string;
  status: WorkoutStatus;
  exercises: WorkoutExercise[];
}

export interface WorkoutListResponse {
  data: Workout[];
  page: number;
  limit: number;
  total: number;
}

export interface WorkoutPayload {
  title: string;
  comment: string;
  scheduledAt: string;
  status?: WorkoutStatus;
  exercises: Omit<WorkoutExercise, "name">[];
}

export interface Report {
  from: string | null;
  to: string | null;
  completedWorkouts: number;
  totalSets: number;
  totalRepetitions: number;
  totalVolumeKg: number;
  exercises: (Omit<WorkoutExercise, "sets" | "repetitions" | "weightKg"> & {
    sessions: number;
    totalSets: number;
    totalRepetitions: number;
    maxWeightKg: number;
    totalVolumeKg: number;
  })[];
}