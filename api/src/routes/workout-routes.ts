import { Router } from "express";
import {
  createWorkout,
  deleteWorkout,
  findWorkoutById,
  findWorkoutItems,
  listWorkouts,
  replaceWorkout,
  toWorkoutResponse,
  type DbWorkout,
} from "../db/workout-repository";
import { AppError } from "../errors/app-error";
import {
  getAuthUser,
  requireAuth,
  type AuthenticatedRequest,
} from "../middlewares/require-auth";
import { formatZodErrors } from "../schemas/auth-schema";
import {
  createWorkoutSchema,
  listWorkoutsQuerySchema,
  updateWorkoutSchema,
} from "../schemas/workout-schema";

export const workoutRouter = Router();

workoutRouter.use(requireAuth);

async function findOwnedWorkout(
  req: AuthenticatedRequest,
  deniedMessage: string
): Promise<DbWorkout> {
  const workout = await findWorkoutById(String(req.params.id));
  if (!workout) {
    throw new AppError(404, "Không tìm thấy workout");
  }
  if (workout.userId !== getAuthUser(req).id) {
    throw new AppError(403, deniedMessage);
  }
  return workout;
}

async function loadWorkoutResponse(id: string) {
  const workout = await findWorkoutById(id);
  if (!workout) {
    throw new AppError(404, "Không tìm thấy workout");
  }
  return toWorkoutResponse(workout, await findWorkoutItems([id]));
}

workoutRouter.post("/", async (req: AuthenticatedRequest, res) => {
  const parsed = createWorkoutSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      400,
      "Dữ liệu workout không hợp lệ",
      formatZodErrors(parsed.error.issues)
    );
  }

  const id = await createWorkout(getAuthUser(req).id, parsed.data);
  res.status(201).json(await loadWorkoutResponse(id));
});

workoutRouter.get("/", async (req: AuthenticatedRequest, res) => {
  const parsed = listWorkoutsQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    throw new AppError(
      400,
      "Tham số truy vấn không hợp lệ",
      formatZodErrors(parsed.error.issues)
    );
  }

  const { status, page, limit } = parsed.data;
  const { data, total } = await listWorkouts({
    userId: getAuthUser(req).id,
    status,
    page,
    limit,
  });
  res.status(200).json({ data, page, limit, total });
});

workoutRouter.get("/:id", async (req: AuthenticatedRequest, res) => {
  const workout = await findOwnedWorkout(
    req,
    "Bạn không có quyền xem workout này"
  );
  res.status(200).json(await loadWorkoutResponse(workout.id));
});

workoutRouter.put("/:id", async (req: AuthenticatedRequest, res) => {
  const workout = await findOwnedWorkout(
    req,
    "Bạn không có quyền sửa workout này"
  );

  const parsed = updateWorkoutSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      400,
      "Dữ liệu workout không hợp lệ",
      formatZodErrors(parsed.error.issues)
    );
  }

  await replaceWorkout(workout.id, parsed.data);
  res.status(200).json(await loadWorkoutResponse(workout.id));
});

workoutRouter.delete("/:id", async (req: AuthenticatedRequest, res) => {
  const workout = await findOwnedWorkout(
    req,
    "Bạn không có quyền xoá workout này"
  );
  await deleteWorkout(workout.id);
  res.status(204).send();
});