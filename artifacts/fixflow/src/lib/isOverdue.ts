import { Timestamp } from "firebase/firestore";

export function isOverdue(createdAt: Timestamp | null | undefined): boolean {
  if (!createdAt || !createdAt.toDate) return false;
  const createdDate = createdAt.toDate();
  const now = new Date();
  const diffHours = (now.getTime() - createdDate.getTime()) / (1000 * 60 * 60);
  return diffHours > 48;
}
