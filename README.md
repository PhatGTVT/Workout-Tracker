# Workout Tracker

Bài tổng Chặng 6: đề [Workout Tracker](https://roadmap.sh/projects/fitness-workout-tracker) của roadmap.sh, thêm giao diện Next.js, dữ liệu qua Drizzle và PostgreSQL, cache Redis, test ba tầng và CI.

## Chạy local
1. Cài Node 22 trở lên và Docker Desktop.
2. Ở gốc repo: `docker compose up -d --wait postgres redis`.
3. Trong `api/`: tạo `.env` từ `.env.example` (điền `JWT_SECRET`), rồi `npm install`, `npm run db:migrate`, `npm run db:seed`, `npm run dev`. Tài liệu API ở http://localhost:4000/docs.
4. Trong `web/`: tạo `.env.local` từ `.env.example`, rồi `npm install`, `npm run dev`. Mở http://localhost:3000.

## Chạy bằng Docker

`docker compose up -d --build` ở gốc repo, mở http://localhost:3000. Container `api` tự chạy migrate và seeder trước khi mở cổng 4000.

## Test và CI

- `api`: `npm run test:unit`, `npm run test:api` (cần Postgres và Redis đang chạy).
- `web`: `npm run test:e2e` (Playwright tự bật API và web).
- Lần chạy CI gần nhất trên `main`: <điền link>
- Bằng chứng gitleaks: <điền link lần chạy job secret-scan xanh>

## Theo dõi chặng

| Chặng | Ngày bắt đầu | Ngày qua | Số ngày thật | Số lần làm lại | Người chốt |
| ----- | ------------ | -------- | ------------ | -------------- | ---------- |
| 6     |              |          |              |                |            |

## Task ước lượng và thời gian thật
┌───────────────────────────────────────┬───────┬─────┬─────────────────┬───────────────┐
│ Task                                  │ Issue │ PR  │ Ước lượng       │ Thực tế       │
├───────────────────────────────────────┼───────┼─────┼─────────────────┼───────────────┤
│ 1. Thiết lập dự án API                │ #1    │ #9  │ 30p             │ 1h18          │
├───────────────────────────────────────┼───────┼─────┼─────────────────┼───────────────┤
│ 2. Seeder bài tập và cache Redis      │ #2    │ #10 │ 30p             │ 1h12          │
├───────────────────────────────────────┼───────┼─────┼─────────────────┼───────────────┤
│ 3. Đăng ký, đăng nhập JWT             │ #3    │ #11 │ 30p             │ 51p           │
├───────────────────────────────────────┼───────┼─────┼─────────────────┼───────────────┤
│ 4. CRUD workout                       │ #4    │ #12 │ 30p             │ 20p           │
├───────────────────────────────────────┼───────┼─────┼─────────────────┼───────────────┤
│ 5. Danh sách workout và báo cáo       │ #5    │ #13 │ 30p             │ 31p           │
├───────────────────────────────────────┼───────┼─────┼─────────────────┼───────────────┤
│ 6. Web: đăng ký, đăng nhập, đăng xuất │ #6    │ #14 │ 30p             │ ~5h (có nghỉ) │
├───────────────────────────────────────┼───────┼─────┼─────────────────┼───────────────┤
│ 7. Web: quản lý workout và báo cáo    │ #7    │ #15 │ 30p             │ 15p           │
├───────────────────────────────────────┼───────┼─────┼─────────────────┼───────────────┤
│ 8. Docker, E2E và CI                  │ #8    │ #16 │ 30p             │ 3h45          │
└───────────────────────────────────────┴───────┴─────┴─────────────────┴───────────────┘

## Lần AI sinh code sai
CI sinh `PORT: 4000` ở cấp job, làm `next dev` (cũng đọc `PORT`) tranh cổng 4000 với API trong bước E2E. Phát hiện nhờ log `EADDRINUSE :::4000` ở bước`test:e2e`; sửa bằng cách xoá dòng đó. Chi tiết: <điền link PR #16>.

## Vì sao cache ở đây

`GET /exercises` cache trong Redis với key `cache:exercises:v1`, TTL 1 giờ (`EXERCISES_CACHE_TTL_SECONDS=3600`).

- Danh sách bài tập chỉ đổi khi chạy seeder, nhưng được đọc mỗi lần mở form tạo hoặc sửa workout.
- Chấp nhận dữ liệu cũ tối đa 1 giờ; seeder xoá key sau khi chạy nên thường không phải chờ hết TTL.
- Redis chết thì API đọc thẳng PostgreSQL, không trả 500.

Bằng chứng TTL:

PS D:\2_MONBACK\it-training-main\00-BaiTap\FullStack\Workout-Tracker\api> docker compose exec redis redis-cli TTL cache:exercises:v1
(integer) 3248

## Cây component và nơi đặt state

```text
RootLayout (app/layout.tsx)
├── LoginPage / RegisterPage (Server Component)
│   └── AuthForm (client; state: lỗi Zod phía client; useActionState giữ lỗi từ API)
├── HomePage (Server Component; đọc ?status, ?page; gọi GET /workouts)
├── NewWorkoutPage, WorkoutPage (Server Component; gọi GET /exercises, GET /workouts/:id)
│   └── WorkoutForm (client; state: danh sách dòng bài tập, lỗi Zod; useActionState giữ lỗi từ API)
└── ReportsPage (Server Component; đọc ?from, ?to; gọi GET /reports)
```

- Tab, trang và khoảng ngày nằm trên URL nên trang server tự đọc, không cần state.
- `WorkoutForm` là component gần nhất cần danh sách dòng bài tập nên giữ state đó.
- Token nằm trong cookie httpOnly, chỉ code server (`lib/api.ts`) đọc được.
- Không dùng `useEffect`.