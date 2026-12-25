import "dotenv/config";
import request from "supertest";
import { app } from "../app";

export const api = () => request(app);

export function uniqueEmail() {
  return `u-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
}

export async function registerUser() {
  const email = uniqueEmail();
  const password = "MatKhau123";
  const res = await api().post("/register").send({ name: "Workout User", email, password });
  return { email, password, token: res.body.token as string };
}