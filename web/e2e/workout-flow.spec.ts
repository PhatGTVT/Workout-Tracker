import { expect, test } from "@playwright/test";

test("đăng ký, tạo workout, đánh dấu đã tập, xem báo cáo rồi đăng xuất", async ({
  page,
}) => {
  const email = `e2e-${Date.now()}@example.com`;

  await page.goto("/register");
  await page.getByLabel("Tên").fill("E2E User");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mật khẩu").fill("MatKhau123");
  await page.getByRole("button", { name: "Đăng ký" }).click();
  await expect(page.getByRole("heading", { name: "Workout của tôi" })).toBeVisible();

  await page.getByRole("link", { name: "Tạo workout" }).click();
  await page.getByLabel("Tiêu đề").fill("Buổi E2E");
  await page.getByLabel("Ngày giờ tập").fill("2030-06-01T07:30");
  await page.getByLabel("Bài").selectOption({ label: "Squat" });
  await page.getByLabel("Tạ (kg)").fill("50");
  await page.getByRole("button", { name: "Lưu workout" }).click();

  await expect(page).toHaveURL(/status=pending/);
  await page.getByRole("link", { name: "Buổi E2E" }).click();
  await page.getByLabel("Trạng thái").selectOption("completed");
  await page.getByRole("button", { name: "Lưu workout" }).click();

  await expect(page).toHaveURL(/status=completed/);
  await expect(page.getByRole("link", { name: "Buổi E2E" })).toBeVisible();

  await page.getByRole("link", { name: "Báo cáo" }).click();
  await expect(page.getByTestId("completed-workouts")).toHaveText("1");

  await page.getByRole("link", { name: "← Danh sách" }).click();
  await page.getByRole("button", { name: "Đăng xuất" }).click();
  await expect(page).toHaveURL(/\/login$/);
});