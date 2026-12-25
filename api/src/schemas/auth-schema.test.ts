import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  formatZodErrors,
  loginSchema,
  registerSchema,
} from "./auth-schema";

const validRegister = {
  name: "Phat",
  email: "phat@example.com",
  password: "Matkhau123",
};

describe("registerSchema", () => {
  test("nhận dữ liệu hợp lệ", () => {
    assert.equal(registerSchema.safeParse(validRegister).success, true);
  });

  test("cắt khoảng trắng ở tên và email", () => {
    const result = registerSchema.parse({
      ...validRegister,
      name: "  Phat  ",
      email: "  phat@example.com  ",
    });
    assert.equal(result.name, "Phat");
    assert.equal(result.email, "phat@example.com");
  });

  test("từ chối tên ngắn hơn 2 ký tự", () => {
    const result = registerSchema.safeParse({ ...validRegister, name: "A" });
    assert.equal(result.success, false);
  });

  test("từ chối email sai định dạng", () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      email: "khong-phai-email",
    });
    assert.equal(result.success, false);
  });

  test("từ chối mật khẩu ngắn hơn 8 ký tự", () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      password: "1234567",
    });
    assert.equal(result.success, false);
  });

  test("chấp nhận mật khẩu đúng 72 ký tự, từ chối 73 ký tự", () => {
    const at72 = registerSchema.safeParse({
      ...validRegister,
      password: "a".repeat(72),
    });
    const at73 = registerSchema.safeParse({
      ...validRegister,
      password: "a".repeat(73),
    });
    assert.equal(at72.success, true);
    assert.equal(at73.success, false);
  });
});

describe("loginSchema", () => {
  test("từ chối mật khẩu rỗng", () => {
    const result = loginSchema.safeParse({
      email: "phat@example.com",
      password: "",
    });
    assert.equal(result.success, false);
  });

  test("không áp giới hạn độ dài tối thiểu 8 như đăng ký", () => {
    const result = loginSchema.safeParse({
      email: "phat@example.com",
      password: "abc",
    });
    assert.equal(result.success, true);
  });
});

describe("formatZodErrors", () => {
  test("gom thông báo lỗi theo tên trường", () => {
    const result = registerSchema.safeParse({
      name: "A",
      email: "phat@example.com",
      password: "123",
    });
    assert.equal(result.success, false);
    if (result.success) return;

    assert.deepEqual(formatZodErrors(result.error.issues), {
      name: ["Tên phải có ít nhất 2 ký tự"],
      password: ["Mật khẩu phải có ít nhất 8 ký tự"],
    });
  });

  test("lỗi không thuộc trường nào được gom vào khoá body", () => {
    const result = registerSchema.safeParse("không phải object");
    assert.equal(result.success, false);
    if (result.success) return;

    const details = formatZodErrors(result.error.issues);
    assert.deepEqual(Object.keys(details), ["body"]);
  });
});