// Ц6: чем закончилось действие — ?r=… . Ключ — хвост ch.leave.r.*.
export const LEAVE_NOTES = ["started", "stayed", "name", "late", "gone", "err"] as const;
export type LeaveNote = (typeof LEAVE_NOTES)[number];
export const isLeaveNote = (s: unknown): s is LeaveNote => (LEAVE_NOTES as readonly unknown[]).includes(s);
export const isGoodLeaveNote = (n: LeaveNote): boolean => n === "started" || n === "stayed";
