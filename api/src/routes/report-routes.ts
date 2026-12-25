import { Router } from "express";
import { listCompletedRows } from "../db/workout-repository";
import { AppError } from "../errors/app-error";
import {
  getAuthUser,
  requireAuth,
  type AuthenticatedRequest,
} from "../middlewares/require-auth";
import { buildReport } from "../reports/build-report";
import { formatZodErrors } from "../schemas/auth-schema";
import { reportQuerySchema } from "../schemas/workout-schema";

export const reportRouter = Router();

reportRouter.use(requireAuth);

reportRouter.get("/", async (req: AuthenticatedRequest, res) => {
  const parsed = reportQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    throw new AppError(
      400,
      "Tham số truy vấn không hợp lệ",
      formatZodErrors(parsed.error.issues)
    );
  }

  const { from, to } = parsed.data;
  const rows = await listCompletedRows({ userId: getAuthUser(req).id, from, to });
  res.status(200).json(buildReport(rows, from ?? null, to ?? null));
});