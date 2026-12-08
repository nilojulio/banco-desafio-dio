import type { Reply } from "./assistant";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  reply?: Reply;
  error?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  updatedAt: number;
  messages: ChatMessage[];
}

const KEY = "banco-dio-conversas-v1";

export function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as Conversation[]) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveConversations(list: Conversation[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 30)));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
}

export const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
