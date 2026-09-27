export interface CustomHistoryEvent {
  id: string;
  title: string;
  year: string;
  month: number; // 1 - 12
  day: number; // 1 - 31
  description: string;
  coverImageUri?: string;
  createdAt: number;
  notificationId?: string;
}
