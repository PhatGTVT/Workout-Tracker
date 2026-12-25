# Workout Tracker

Bài tổng Chặng 6: đề [Workout Tracker](https://roadmap.sh/projects/fitness-workout-tracker) của roadmap.sh, thêm giao diện Next.js, dữ liệu qua Drizzle và PostgreSQL, cache Redis, test ba tầng và CI.

## Chạy local

## Theo dõi chặng

| Chặng | Ngày bắt đầu | Ngày qua | Số ngày thật | Số lần làm lại | Người chốt |
| ----- | ------------ | -------- | ------------ | -------------- | ---------- |
| 6     |              |          |              |                |            |

## Task, ước lượng và thời gian thật

| Task | Issue | PR | Ước lượng | Thực tế |
| ---- | ----- | -- | --------- | ------- |
| 1. Thiết lập dự án API | | | | |
| 2. Seeder bài tập và cache Redis | | | | |
| 3. Đăng ký, đăng nhập JWT | | | | |
| 4. CRUD workout | | | | |
| 5. Danh sách workout và báo cáo | | | | |
| 6. Web: đăng ký, đăng nhập, đăng xuất | | | | |
| 7. Web: quản lý workout và báo cáo | | | | |
| 8. Docker, E2E và CI | | | | |

## Lần AI sinh code sai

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