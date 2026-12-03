import Link from "next/link";
import Image from "next/image";
import config from "@/config";
import { TOPICS } from "@/lib/seoTopics";

const LOGO_SRC = "/logo-light.svg";

const Footer = () => {
  return (
    <footer className="relative border-t border-emerald-900/8 bg-[#1a2624] text-emerald-50/95">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(52,120,90,0.25),transparent)]"
        aria-hidden
      />
      <div className="relative mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:py-20">
        <div className="flex flex-col gap-12 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm text-center md:text-left">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 md:justify-start"
            >
              <Image
                src={LOGO_SRC}
                alt={`${config.appName} logo`}
                priority
                className="h-8 w-8"
                width={32}
                height={32}
              />
              <span className="text-lg font-semibold tracking-tight text-white">
                {config.appName}
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-emerald-100/75">
              {config.appDescription}
            </p>
            <p className="mt-6 text-xs text-emerald-200/50">
              © {new Date().getFullYear()} {config.appName}. All rights reserved.
            </p>
            <p className="mt-2 text-xs text-emerald-200/45">Built with ❤️ by Gautam</p>
          </div>

          <div className="flex flex-col items-center gap-4 md:items-start">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400/70">
              Get support
            </p>
            <nav className="flex flex-col items-center gap-3 text-sm md:items-start">
              {TOPICS.map((t) => (
                <Link key={t.slug} href={`/${t.slug}`} className="text-emerald-100/85 transition hover:text-white">
                  {t.nav}
                </Link>
              ))}
              <Link href="/pricing" className="text-emerald-100/85 transition hover:text-white">
                Pricing
              </Link>
              <Link href="/therapist-info" className="text-emerald-100/85 transition hover:text-white">
                For therapists
              </Link>
            </nav>
          </div>

          <div className="flex flex-col items-center gap-4 md:items-end">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400/70">
              Links
            </p>
            <nav className="flex flex-col items-center gap-3 text-sm md:items-end">
              <Link
                href="/contact"
                className="text-emerald-100/85 transition hover:text-white"
              >
                Contact us
              </Link>
              <Link
                href="/Medical-Disclaimer"
                className="text-emerald-100/85 transition hover:text-white"
              >
                Medical disclaimer
              </Link>
              <Link href="/tos" className="text-emerald-100/85 transition hover:text-white">
                Terms and conditions
              </Link>
              <Link
                href="/Refund-Policy"
                className="text-emerald-100/85 transition hover:text-white"
              >
                Refund and cancellation
              </Link>
              <Link
                href="/privacy-policy"
                className="text-emerald-100/85 transition hover:text-white"
              >
                Privacy policy
              </Link>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
