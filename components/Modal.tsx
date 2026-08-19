"use client";

import { useEffect, useRef } from "react";

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="fixed top-1/2 left-1/2 m-0 -translate-x-1/2 -translate-y-1/2 w-[min(28rem,calc(100vw-2rem))] rounded-2xl border border-hairline bg-canvas p-6 text-ink backdrop:bg-black/40"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-display">{title}</h2>
        <button
          onClick={onClose}
          aria-label="Close"
          className="text-muted hover:text-ink text-xl leading-none"
        >
          &times;
        </button>
      </div>
      {children}
    </dialog>
  );
}
