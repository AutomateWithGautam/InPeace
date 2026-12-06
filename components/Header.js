"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import ButtonSignin from "./ButtonSignin";
import config from "@/config";

const LOGO_SRC = "/logo.svg";

const links = [
  {
    href: "/#how-it-works",
    label: "How it works",
  },
  {
    href: "/#pricing",
    label: "Pricing",
  },
  {
    href: "/#faq",
    label: "FAQ",
  },
  {
    href: "/application",
    label: "For therapists",
  },
];

// Clients sign in by email link here; the page links therapists to their password login.
const getSignInHref = () => "/signin";

const HeaderNav = () => {
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { status } = useSession();

  // Once the page scrolls, the bar floats in as a smaller rounded pill. Two thresholds so
  // it doesn't flicker when you stop right at the edge.
  useEffect(() => {
    const onScroll = () => setScrolled((was) => (was ? window.scrollY > 8 : window.scrollY > 40));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [searchParams]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === "Escape" && setIsOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  const cta =
    status === "authenticated" ? (
      <ButtonSignin extraStyle="btn-primary rounded-full border-0 px-5 shadow-md shadow-primary/15" />
    ) : (
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2">
        <Link
          href={getSignInHref()}
          className="btn btn-ghost rounded-full border border-emerald-900/10 bg-white/60 text-sm text-[#3d4f4c] hover:bg-emerald-50"
        >
          Sign in
        </Link>
      </div>
    );

  return (
    <>
    <header className="sticky top-0 z-40">
      {/* The bar's background. It never changes the header's height (no layout jump):
          on scroll it just shrinks into a floating pill behind the same content. */}
      <div
        aria-hidden
        className={`absolute transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? "inset-y-1.5 left-[max(0.75rem,calc(50%-28rem))] right-[max(0.75rem,calc(50%-28rem))] rounded-full bg-white/80 shadow-[0_12px_40px_-16px_rgba(16,33,27,0.35)] ring-1 ring-emerald-900/10 backdrop-blur-md"
            : "inset-y-0 left-0 right-0 rounded-none border-b border-emerald-900/5 bg-[#f7faf8]/90 backdrop-blur-md"
        }`}
      />
      <nav
        className={`relative mx-auto flex w-full items-center justify-between py-3 transition-[max-width,padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled ? "max-w-[56rem] px-7 sm:px-9" : "max-w-7xl px-6 sm:px-8"
        }`}
        aria-label="Global"
      >
        <div className="flex lg:flex-1">
          <Link
            className="flex shrink-0 items-center gap-2"
            href="/"
            title={`${config.appName} home`}
          >
            <Image
              src={LOGO_SRC}
              alt={`${config.appName} logo`}
              className="h-8 w-8"
              priority
              width={32}
              height={32}
            />
            <span className="text-lg font-semibold tracking-tight text-[#1e2d2a]">
              {config.appName}
            </span>
          </Link>
        </div>

        <div className="flex lg:hidden">
          <button
            type="button"
            className="-m-2.5 inline-flex items-center justify-center rounded-full p-2.5 text-[#3d4f4c]"
            onClick={() => setIsOpen(true)}
            aria-expanded={isOpen}
          >
            <span className="sr-only">Open main menu</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="h-6 w-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
              />
            </svg>
          </button>
        </div>

        <div className="hidden items-center gap-10 lg:flex">
          {links.map((link) => (
            <Link
              href={link.href}
              key={link.href}
              className="text-sm font-medium text-[#3d4f4c]/85 transition hover:text-emerald-800"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden lg:flex lg:flex-1 lg:justify-end">
          {status === "loading" ? (
            <div className="h-10 w-28 animate-pulse rounded-full bg-emerald-100/80" />
          ) : (
            cta
          )}
        </div>
      </nav>
    </header>

      {/* Outside <header> on purpose: the header's backdrop blur would trap this fixed
          drawer inside the header bar's height. */}
      <div className={`relative z-50 lg:hidden ${isOpen ? "" : "hidden"}`} role="dialog" aria-modal="true" aria-label="Menu">
        <div
          className="fixed inset-0 z-40 bg-emerald-950/20 backdrop-blur-sm"
          aria-hidden
          onClick={() => setIsOpen(false)}
        />
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-sm overflow-y-auto border-l border-emerald-900/10 bg-[#f7faf8] px-6 py-4 shadow-2xl sm:max-w-sm">
          <div className="flex items-center justify-between">
            <Link
              className="flex items-center gap-2"
              href="/"
              onClick={() => setIsOpen(false)}
            >
              <Image
                src={LOGO_SRC}
                alt={`${config.appName} logo`}
                className="h-8 w-8"
                width={32}
                height={32}
              />
              <span className="font-semibold text-[#1e2d2a]">{config.appName}</span>
            </Link>
            <button
              type="button"
              className="rounded-full p-2 text-[#3d4f4c]"
              onClick={() => setIsOpen(false)}
            >
              <span className="sr-only">Close menu</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="h-6 w-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div className="mt-8 flex flex-col gap-4">
            {links.map((link) => (
              <Link
                href={link.href}
                key={link.href}
                className="text-lg font-medium text-[#3d4f4c]"
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="divider border-emerald-900/10" />
          <div className="flex flex-col gap-3">
            {status === "authenticated" ? (
              <ButtonSignin extraStyle="btn-primary rounded-full w-full" />
            ) : (
              <Link
                href={getSignInHref()}
                className="btn btn-outline rounded-full w-full border-emerald-800/20"
                onClick={() => setIsOpen(false)}
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

const SuspendedHeader = () => (
  <Suspense fallback={<header className="h-16 border-b border-emerald-900/5 bg-[#f7faf8]/90" />}>
    <HeaderNav />
  </Suspense>
);

export default SuspendedHeader;
