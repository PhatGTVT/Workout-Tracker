import { Router } from "express";
import { getExercises } from "../services/exercise-service";

export const exerciseRouter = Router();

exerciseRouter.get("/", async (_req, res) => {
  const data = await getExercises();
  res.status(200).json({ data });
});