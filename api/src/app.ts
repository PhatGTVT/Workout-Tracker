import fs from "node:fs";
import path from "node:path";
import cors from "cors";
import express from "express";
import swaggerUi from "swagger-ui-express";
import { parse } from "yaml";
import { errorHandler } from "./middlewares/error-handler";
import { authRouter } from "./routes/auth-routes";
import { exerciseRouter } from "./routes/exercise-routes";
import { reportRouter } from "./routes/report-routes";
import { workoutRouter } from "./routes/workout-routes";

const openapiDocument = parse(
  fs.readFileSync(path.join(__dirname, "..", "openapi.yaml"), "utf8")
);

export const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/", authRouter);
app.use("/exercises", exerciseRouter);
app.use("/workouts", workoutRouter);
app.use("/reports", reportRouter);
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapiDocument));

app.use(errorHandler);