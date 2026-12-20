export const notificationTypes = [
  "waitlist_promoted",
  "match_cancelled",
  "match_postponed",
  "match_reminder",
  "match_updated",
  "attendance_present",
  "attendance_absent",
  "reliability_unlocked",
  "reliability_updated",
] as const;

export type NotificationType = (typeof notificationTypes)[number];

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  data: {
    type?: "match" | "profile";
    match_id?: string;
    [key: string]: unknown;
  };
  is_read: boolean;
  created_at: string;
}

export type NotificationSectionKey =
  | "today"
  | "yesterday"
  | "thisWeek"
  | "older";

export interface NotificationSection {
  key: NotificationSectionKey;
  items: NotificationItem[];
}
