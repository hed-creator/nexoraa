import type { ChatMessage, ConsultationResponse } from "./consultation";

export type HistoryEntry = {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
  result?: ConsultationResponse;
};

const KEY = "nexora.history.v1";

export function readHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function writeHistory(items: HistoryEntry[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(items.slice(0, 30)));
  } catch {
    // Storage may be disabled or full. The current conversation remains usable in memory.
  }
}
