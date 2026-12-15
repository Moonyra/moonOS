import { useSyncExternalStore } from "react";
import type { AppId } from "../data/desktop";

export type Notification = {
  id: number;
  icon: string;
  // Optional picture (e.g. album art) shown instead of the emoji icon.
  image?: string;
  title: string;
  message?: string;
  // Clicking the toast opens this app.
  app?: AppId;
};

const MAX_SICHTBAR = 3;
const DAUER_MS = 6500;

let toasts: Notification[] = [];
let naechsteId = 1;
const listeners = new Set<() => void>();
const timers = new Map<number, number>();

function emit(next: Notification[]) {
  toasts = next;
  listeners.forEach((listener) => listener());
}

export function dismiss(id: number) {
  window.clearTimeout(timers.get(id));
  timers.delete(id);
  emit(toasts.filter((toast) => toast.id !== id));
}

// Small global toast API so any part of moonOS can post a notification.
export function notify(toast: Omit<Notification, "id">) {
  const id = naechsteId++;
  const next = [...toasts, { ...toast, id }];
  // Drop the oldest ones when too many pile up.
  next.slice(0, Math.max(0, next.length - MAX_SICHTBAR)).forEach(({ id: alteId }) => {
    window.clearTimeout(timers.get(alteId));
    timers.delete(alteId);
  });
  emit(next.slice(-MAX_SICHTBAR));
  timers.set(id, window.setTimeout(() => dismiss(id), DAUER_MS));
}

// Pause auto-dismiss while the pointer rests on a toast.
export function pause(id: number) {
  window.clearTimeout(timers.get(id));
  timers.delete(id);
}

export function resume(id: number) {
  if (timers.has(id)) return;
  timers.set(id, window.setTimeout(() => dismiss(id), DAUER_MS / 2));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useNotifications() {
  return useSyncExternalStore(subscribe, () => toasts);
}
