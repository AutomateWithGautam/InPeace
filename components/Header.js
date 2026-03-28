"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import ButtonSignin from "./ButtonSignin";
import config from "@/config";

const LOGO_SRC = "/icon.png";

const links = [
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
    label: "Therapist SignUp",
  },
];

const getSignInHref = () =>
  `/api/auth/signin?callbackUrl=${encodeURIComponent("/dashboard")}`;

const HeaderNav = () => {
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);
  const { status } = useSession();

  useEffect(() => {
    setIsOpen(false);
  }, [searchParams]);

  const cta =
    status === "authenticated" ? (
      <ButtonSignin extraStyle="btn-primary rounded-full border-0 px-5 shadow-md shadow-primary/15" />
    ) : (
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2">
        <Link
          href="/#pricing"
          className="btn btn-primary rounded-full border-0 px-5 text-sm shadow-md shadow-primary/20"
        >
          Choose a plan
        </Link>
        <Link
          href={getSignInHref()}
          className="btn btn-ghost rounded-full border border-emerald-900/10 bg-white/60 text-sm text-[#3d4f4c] hover:bg-emerald-50"
        >
          Sign in
        </Link>
      </div>
    );

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-900/5 bg-[#f7faf8]/90 backdrop-blur-md">
      <nav
        className="container mx-auto flex items-center justify-between px-6 py-3 sm:px-8"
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
            <div className="h-10 w-40 animate-pulse rounded-full bg-emerald-100/80" />
          ) : (
            cta
          )}
        </div>
      </nav>

      <div className={`relative z-50 ${isOpen ? "" : "hidden"}`}>
        <div
          className="fixed inset-0 z-40 bg-emerald-950/20 backdrop-blur-sm sm:hidden"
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
              <>
                <Link
                  href="/#pricing"
                  className="btn btn-primary rounded-full w-full"
                  onClick={() => setIsOpen(false)}
                >
                  Choose a plan
                </Link>
                <Link
                  href={getSignInHref()}
                  className="btn btn-outline rounded-full w-full border-emerald-800/20"
                  onClick={() => setIsOpen(false)}
                >
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

const SuspendedHeader = () => (
  <Suspense fallback={<header className="h-16 border-b border-emerald-900/5 bg-[#f7faf8]/90" />}>
    <HeaderNav />
  </Suspense>
);

export default SuspendedHeader;
