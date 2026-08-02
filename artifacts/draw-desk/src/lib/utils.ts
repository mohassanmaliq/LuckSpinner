import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, formatDistanceToNow } from "date-fns"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date | null | undefined) {
  if (!date) return "";
  return format(new Date(date), "MMM d, yyyy 'at' h:mm a");
}

export function formatTimeRemaining(date: string | Date | null | undefined) {
  if (!date) return "";
  const d = new Date(date);
  if (d < new Date()) return "Ended";
  return formatDistanceToNow(d, { addSuffix: true });
}

export function cnTicketEdge() {
  return "ticket-edge-y";
}

export function cnTicketCutout() {
  return "ticket-cutout ticket-cutout-shadow";
}
