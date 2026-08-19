"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { Modal } from "./Modal";

type Variant = "danger" | "warning" | "info";

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  variant?: Variant;
}

function AlertIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path
        d="M12 4 2.5 20.5h19L12 4Z M12 10v4 M12 17.5v.01"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5 M12 7.5v.01" strokeLinecap="round" />
    </svg>
  );
}

const VARIANTS: Record<Variant, { icon: React.ReactNode; color: string; confirmClass: string }> = {
  danger: { icon: <AlertIcon />, color: "var(--color-error)", confirmClass: "pill-button-danger" },
  warning: { icon: <AlertIcon />, color: "var(--color-coral)", confirmClass: "pill-button-primary" },
  info: { icon: <InfoIcon />, color: "var(--color-action-blue)", confirmClass: "pill-button-primary" },
};

const ConfirmContext = createContext<(opts: ConfirmOptions) => Promise<boolean>>(() =>
  Promise.resolve(false)
);

export function useConfirm() {
  return useContext(ConfirmContext);
}

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [opts, setOpts] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback((options: ConfirmOptions) => {
    setOpts(options);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const settle = useCallback((result: boolean) => {
    resolver.current?.(result);
    resolver.current = null;
    setOpts(null);
  }, []);

  const variant = VARIANTS[opts?.variant ?? "danger"];

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {opts && (
        <Modal open onClose={() => settle(false)} title={opts.title}>
          <div className="flex gap-3">
            <span style={{ color: variant.color }} className="shrink-0">
              {variant.icon}
            </span>
            <p className="text-sm text-slate leading-relaxed">{opts.message}</p>
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <button onClick={() => settle(false)} className="pill-button pill-button-outline">
              Cancel
            </button>
            <button autoFocus onClick={() => settle(true)} className={`pill-button ${variant.confirmClass}`}>
              {opts.confirmLabel ?? "Confirm"}
            </button>
          </div>
        </Modal>
      )}
    </ConfirmContext.Provider>
  );
}
