import { useSyncExternalStore } from "react";

export type ChatMessage = { id: string; role: "user" | "assistant"; text: string; createdAt: number };
export type Thread = { id: string; title: string; updatedAt: number; messages: ChatMessage[] };

const KEY = "sazon-threads-v1";
const EMPTY: Thread[] = [];
let cache: Thread[] | null = null;
const listeners = new Set<() => void>();

function read(): Thread[] {
  if (typeof window === "undefined") return EMPTY;
  if (cache) return cache;
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(parsed) ? (parsed as Thread[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(next: Thread[]) {
  cache = next;
  window.localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

export function useThreads(): Thread[] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => EMPTY,
  );
}

export function createThread(): string {
  const id = crypto.randomUUID().slice(0, 8);
  write([{ id, title: "Nueva conversación", updatedAt: Date.now(), messages: [] }, ...read()]);
  return id;
}

/** Returns the latest empty thread if one exists, so repeated calls never pile up blank chats. */
export function getOrCreateThread(): string {
  const blank = read().find((t) => t.messages.length === 0);
  return blank ? blank.id : createThread();
}

export function ensureThread(id: string) {
  if (!read().some((t) => t.id === id)) {
    write([{ id, title: "Nueva conversación", updatedAt: Date.now(), messages: [] }, ...read()]);
  }
}

export function addMessage(threadId: string, role: ChatMessage["role"], text: string) {
  const msg: ChatMessage = { id: crypto.randomUUID(), role, text, createdAt: Date.now() };
  write(
    read()
      .map((t) =>
        t.id === threadId
          ? {
              ...t,
              title: t.messages.length === 0 && role === "user" ? text.slice(0, 40) : t.title,
              updatedAt: Date.now(),
              messages: [...t.messages, msg],
            }
          : t,
      )
      .sort((a, b) => b.updatedAt - a.updatedAt),
  );
}

export function deleteThread(id: string) {
  write(read().filter((t) => t.id !== id));
}
