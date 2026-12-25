import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { pool } from "../db/client";
import { redis } from "../lib/redis";
import { api, registerUser, uniqueEmail } from "./helpers";

describe("auth API", () => {
  it("register hợp lệ trả 201 và có token", async () => {
    const res = await api()
      .post("/register")
      .send({ name: "User A", email: uniqueEmail(), password: "MatKhau123" });
    assert.equal(res.status, 201);
    assert.ok(res.body.token);
  });

  it("register trùng email trả 409", async () => {
    const user = await registerUser();
    const res = await api()
      .post("/register")
      .send({ name: "User A", email: user.email, password: "MatKhau123" });
    assert.equal(res.status, 409);
  });

  it("register thiếu password trả 400", async () => {
    const res = await api()
      .post("/register")
      .send({ name: "User A", email: uniqueEmail() });
    assert.equal(res.status, 400);
  });

  it("register email sai định dạng trả 400", async () => {
    const res = await api()
      .post("/register")
      .send({ name: "User A", email: "khong-phai-email", password: "MatKhau123" });
    assert.equal(res.status, 400);
  });

  it("login đúng trả 200 và có token", async () => {
    const user = await registerUser();
    const res = await api()
      .post("/login")
      .send({ email: user.email, password: user.password });
    assert.equal(res.status, 200);
    assert.ok(res.body.token);
  });

  it("login sai mật khẩu trả 401", async () => {
    const user = await registerUser();
    const res = await api()
      .post("/login")
      .send({ email: user.email, password: "SaiMatKhau999" });
    assert.equal(res.status, 401);
  });

  it("login email không tồn tại trả 401", async () => {
    const res = await api()
      .post("/login")
      .send({ email: uniqueEmail(), password: "MatKhau123" });
    assert.equal(res.status, 401);
  });
});

after(async () => {
  await pool.end();
  await redis.quit();
});