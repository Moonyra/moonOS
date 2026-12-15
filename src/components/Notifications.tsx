import { X } from "lucide-react";
import type { AppId } from "../data/desktop";
import { dismiss, pause, resume, useNotifications } from "../lib/notifications";

// Toast stack in the bottom-right corner, just above the taskbar.
export default function Notifications({ bottomInset, onOpenApp }: { bottomInset: number; onOpenApp: (id: AppId) => void }) {
  const toasts = useNotifications();

  return (
    <div className="pointer-events-none fixed right-3 z-[80] flex w-[min(340px,calc(100vw-24px))] flex-col gap-2" style={{ bottom: bottomInset + 12 }} aria-live="polite" role="status">
      {toasts.map((toast) => {
        const inhalt = (
          <>
            {toast.image
              ? <img className="h-11 w-11 shrink-0 rounded-lg object-cover" src={toast.image} alt="" />
              : <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-white/[.06] text-2xl">{toast.icon}</span>}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-white">{toast.title}</span>
              {toast.message && <span className="line-clamp-2 block text-xs leading-5 text-[#b5bac1]">{toast.message}</span>}
            </span>
          </>
        );
        return (
          <div
            className="toast-in pointer-events-auto relative flex items-center gap-3 rounded-xl border border-white/10 bg-[#1a1720]/95 p-3 pr-9 shadow-[0_16px_40px_rgba(0,0,0,.5)] backdrop-blur-xl"
            key={toast.id}
            onPointerEnter={() => pause(toast.id)}
            onPointerLeave={() => resume(toast.id)}
          >
            {toast.app ? (
              <button
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
                onClick={() => {
                  onOpenApp(toast.app!);
                  dismiss(toast.id);
                }}
              >
                {inhalt}
              </button>
            ) : (
              <span className="flex min-w-0 flex-1 items-center gap-3">{inhalt}</span>
            )}
            <button className="absolute right-2 top-2 rounded-md p-1 text-[#949ba4] transition hover:bg-white/10 hover:text-white" onClick={() => dismiss(toast.id)} aria-label="Benachrichtigung schließen">
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
