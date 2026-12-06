import Link from "next/link";
import Image from "next/image";
import config from "@/config";
import { display } from "@/components/home/theme";
import Grain from "@/components/motion/Grain";

// Rolling hills along the bottom of the footer, echoing the sign-in illustrations.
function Hills() {
  return (
    <svg viewBox="0 0 1440 220" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-28 w-full sm:h-40" aria-hidden>
      <path d="M0 120 C 220 60, 420 70, 640 110 S 1080 170, 1440 90 L1440 220 L0 220 Z" fill="#22352f" />
      <path d="M0 160 C 260 110, 520 120, 760 150 S 1180 200, 1440 140 L1440 220 L0 220 Z" fill="#1d2f29" />
      <path d="M0 195 C 300 165, 640 170, 900 188 S 1260 210, 1440 190 L1440 220 L0 220 Z" fill="#172520" />
    </svg>
  );
}

const LOGO_SRC = "/logo-light.svg";

const Footer = () => {
  return (
    <footer className="relative overflow-hidden border-t border-emerald-900/8 bg-[#1a2624] text-emerald-50/95">
      <Grain opacity={0.06} />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(52,120,90,0.25),transparent)]"
        aria-hidden
      />
      <div className="relative mx-auto max-w-7xl px-6 pb-4 pt-16 sm:px-8 lg:pt-20">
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

      {/* The name, very large, sinking behind the hills. */}
      <div className="relative h-40 sm:h-64 lg:h-80" aria-hidden>
        <p
          className={`${display.className} pointer-events-none absolute inset-x-0 bottom-12 select-none text-center text-[26vw] font-medium leading-none tracking-[-0.04em] text-transparent sm:bottom-4 lg:text-[22vw]`}
          style={{ backgroundImage: "linear-gradient(to bottom, rgba(241,221,178,0.22), rgba(241,221,178,0.02) 75%)", WebkitBackgroundClip: "text", backgroundClip: "text" }}
        >
          {config.appName}
        </p>
        <Hills />
      </div>
    </footer>
  );
};

export default Footer;
