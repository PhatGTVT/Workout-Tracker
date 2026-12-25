import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { Report } from "@/lib/types";

export default async function ReportsPage({ searchParams }: PageProps<"/reports">) {
  const query = await searchParams;
  const from = typeof query.from === "string" ? query.from : "";
  const to = typeof query.to === "string" ? query.to : "";
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  const result = await apiFetch<Report>(`/reports?${params}`);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-6">
      <Link href="/" className="underline">← Danh sách</Link>
      <h1 className="text-2xl font-semibold">Báo cáo tiến độ</h1>
      <form className="flex items-end gap-2 text-sm">
        <label className="flex flex-col">Từ ngày<input type="date" name="from" defaultValue={from} className="rounded border px-2 py-1" /></label>
        <label className="flex flex-col">Đến ngày<input type="date" name="to" defaultValue={to} className="rounded border px-2 py-1" /></label>
        <button className="rounded border px-3 py-1">Xem</button>
      </form>

      {!result.ok ? (
        <p role="alert" className="text-red-600">
          {result.data.error} {Object.values(result.data.details ?? {}).flat().join(", ")}
        </p>
      ) : result.data.completedWorkouts === 0 ? (
        <p>Chưa có buổi tập nào đã hoàn thành trong khoảng này</p>
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            <li>Buổi đã tập: <b data-testid="completed-workouts">{result.data.completedWorkouts}</b></li>
            <li>Tổng hiệp: <b>{result.data.totalSets}</b></li>
            <li>Tổng số lần: <b>{result.data.totalRepetitions}</b></li>
            <li>Tổng khối lượng: <b>{result.data.totalVolumeKg} kg</b></li>
          </ul>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-2">Bài tập</th><th>Số buổi</th><th>Hiệp</th><th>Số lần</th><th>Tạ cao nhất</th><th>Khối lượng</th>
              </tr>
            </thead>
            <tbody>
              {result.data.exercises.map((e) => (
                <tr key={e.exerciseId} className="border-b">
                  <td className="py-2">{e.name}</td><td>{e.sessions}</td><td>{e.totalSets}</td>
                  <td>{e.totalRepetitions}</td><td>{e.maxWeightKg} kg</td><td>{e.totalVolumeKg} kg</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </main>
  );
}