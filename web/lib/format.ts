// App hiển thị và nhập giờ theo giờ Việt Nam (UTC+7, không đổi giờ mùa hè),
// để server (Docker chạy UTC) và trình duyệt ra cùng một kết quả.
const TIME_ZONE = "Asia/Ho_Chi_Minh";
const UTC_OFFSET = "+07:00";

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("vi-VN", { timeZone: TIME_ZONE });
}

export function toDatetimeLocal(iso: string): string {
  return new Date(iso)
    .toLocaleString("sv-SE", {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
    .replace(" ", "T");
}

export function fromDatetimeLocal(value: string): string {
  return `${value}:00${UTC_OFFSET}`;
}