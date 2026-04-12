/* eslint-disable @next/next/no-img-element */
"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";

const ButtonSignin = ({ text = "Get started", extraStyle }) => {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  if (status === "authenticated") {
    const isTherapist = session.user?.role === "therapist";
    const dashPath = isTherapist ? "/therapist-dashboard" : "/dashboard";
    const displayName =
      session.user?.name || session.user?.email || "Account";
    const initial = (
      session.user?.name?.charAt(0) ||
      session.user?.email?.charAt(0) ||
      "?"
    ).toUpperCase();

    return (
      <div ref={ref} className="relative">
        <button
          onClick={() => setOpen((v) => !v)}
          className={`btn gap-2 ${extraStyle || ""}`}
        >
          {session.user?.image ? (
            <img
              src={session.user.image}
              alt={displayName}
              className="h-6 w-6 shrink-0 rounded-full"
              referrerPolicy="no-referrer"
              width={24}
              height={24}
            />
          ) : (
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
              {initial}
            </span>
          )}
          {displayName}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className={`h-4 w-4 shrink-0 opacity-50 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        {open && (
          <div className="absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-2xl border border-emerald-900/8 bg-white/95 py-1.5 shadow-xl shadow-emerald-900/10 backdrop-blur-xl">
            <div className="border-b border-emerald-900/6 px-4 py-2.5">
              <p className="truncate text-sm font-medium text-[#1e2d2a]">
                {displayName}
              </p>
              <p className="truncate text-xs text-[#5c6e6a]/70">
                {session.user?.email}
              </p>
            </div>

            <div className="py-1">
              <button
                onClick={() => {
                  setOpen(false);
                  router.push(dashPath);
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-[#1e2d2a] transition hover:bg-emerald-50/80"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-[#5c6e6a]">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                </svg>
                Dashboard
              </button>
            </div>

            <div className="border-t border-emerald-900/6 py-1">
              <button
                onClick={() => {
                  setOpen(false);
                  signOut({ callbackUrl: "/" });
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-red-600 transition hover:bg-red-50/60"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                Log out
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  const handleClick = () => {
    signIn(undefined, { callbackUrl: "/dashboard" });
  };

  return (
    <button
      className={`btn ${extraStyle || ""}`}
      onClick={handleClick}
    >
      {text}
    </button>
  );
};

export default ButtonSignin;
