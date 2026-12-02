"use client";

import { useEffect, useRef, useState } from "react";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";

// The round avatar in the dashboard header. Clicking it opens a small menu
// with who is signed in and a Sign out button. Used by members and therapists.
export default function ProfileMenu({ name, email, avatarUrl, className = "" }) {
  const [open, setOpen] = useState(false);
  // Open towards whichever side has room (the avatar can wrap to the left on phones).
  const [alignLeft, setAlignLeft] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const initial = ((name || email || "?").trim().charAt(0) || "?").toUpperCase();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          const rect = buttonRef.current?.getBoundingClientRect();
          if (rect) setAlignLeft(rect.right < 272);
          setOpen((o) => !o);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open profile menu"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-[#24382e] text-lg font-semibold text-white ring-2 ring-white transition hover:ring-[#9cb88a] focus-visible:outline-none focus-visible:ring-[#9cb88a]"
      >
        {avatarUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={avatarUrl} alt="" className="h-full w-full rounded-full object-cover" />
        ) : (
          initial
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            style={{ transformOrigin: alignLeft ? "top left" : "top right" }}
            className={`absolute ${alignLeft ? "left-0" : "right-0"} top-[calc(100%+10px)] z-50 w-64 overflow-hidden rounded-2xl border border-[#e4e9e6] bg-white shadow-[0_16px_40px_-12px_rgba(26,43,40,0.25)]`}
          >
            <div className="border-b border-[#eef1ef] px-4 py-3.5">
              {name && <p className="truncate text-sm font-semibold text-[#1f2d27]">{name}</p>}
              {email && <p className="truncate text-[13px] text-[#5f6f68]">{email}</p>}
            </div>
            <div className="p-1.5">
              <button
                type="button"
                role="menuitem"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#1f2d27] transition hover:bg-[#f2f5f1]"
              >
                <svg className="h-4 w-4 text-[#5f6f68]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
