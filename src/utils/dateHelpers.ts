import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameDay,
  isToday as _isToday,
  isPast,
  addDays,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
} from "date-fns";

export function monthDays(date: Date) {
  const start = startOfWeek(startOfMonth(date), { weekStartsOn: 1 });
  const end = endOfWeek(endOfMonth(date), { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end });
}

export function weekDays(date: Date) {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const end = endOfWeek(date, { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end });
}

export { format, isSameDay, _isToday as isToday, isPast, addDays, addMonths, subMonths, addWeeks, subWeeks };

export function fmtDate(d: string | Date, pattern = "yyyy-MM-dd") {
  return format(new Date(d), pattern);
}

export function daysUntil(deadline: string) {
  const ms = new Date(deadline).getTime() - Date.now();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}
