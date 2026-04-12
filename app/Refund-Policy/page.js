import Link from "next/link";
import { getSEOTags } from "@/libs/seo";
import config from "@/config";

export const metadata = getSEOTags({
  title: `Refund and cancellation | ${config.appName}`,
  canonicalUrlRelative: "/Refund-Policy",
});

const RefundPolicy = () => {
  return (
    <main className="max-w-xl mx-auto">
      <div className="p-5">
        <Link href="/" className="btn btn-ghost">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-5 h-5"
          >
            <path
              fillRule="evenodd"
              d="M15 10a.75.75 0 01-.75.75H7.612l2.158 1.96a.75.75 0 11-1.04 1.08l-3.5-3.25a.75.75 0 010-1.08l3.5-3.25a.75.75 0 111.04 1.08L7.612 9.25h6.638A.75.75 0 0115 10z"
              clipRule="evenodd"
            />
          </svg>
          Back
        </Link>

        <h1 className="text-3xl font-extrabold pb-6">Refund and cancellation</h1>

        <div className="leading-relaxed space-y-6">
          <p className="text-sm text-base-content/60">
            Last Updated: March 6, 2026
          </p>

          <p>
            At {config.appName}, we aim to provide accessible and reliable
            mental wellness support. This Refund and cancellation explains when refunds
            may be issued for purchases made on our platform.
          </p>
          <p>
            By purchasing a service from {config.appName}, you agree to the
            terms outlined below.
          </p>

          <div>
            <h2 className="font-bold text-lg mb-2">
              1. Community Membership
            </h2>
            <p>
              Community membership fees are non-refundable once access to the
              community has been granted.
            </p>
            <p className="mt-2">
              Users may cancel their subscription at any time to avoid future
              billing.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">2. Therapy Sessions</h2>
            <p>
              Refunds for therapy sessions may be issued under the following
              circumstances:
            </p>

            <h3 className="font-semibold mt-3 mb-1">Eligible for Refund</h3>
            <p>A refund may be granted if:</p>
            <ul className="list-disc list-inside mt-2">
              <li>The therapist fails to attend the scheduled session</li>
              <li>
                A technical issue prevents the session from taking place
              </li>
              <li>
                The cancellation is made at least 24 hours before the scheduled
                session
              </li>
            </ul>

            <h3 className="font-semibold mt-3 mb-1">Not Eligible for Refund</h3>
            <p>Refunds will not be issued if:</p>
            <ul className="list-disc list-inside mt-2">
              <li>The user misses the scheduled session</li>
              <li>
                The cancellation occurs less than 24 hours before the session
              </li>
              <li>The session has already been completed</li>
            </ul>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">3. Subscription Plans</h2>
            <p>For subscription-based plans:</p>
            <ul className="list-disc list-inside mt-2">
              <li>Users may cancel their subscription at any time.</li>
              <li>
                The cancellation will take effect at the end of the current
                billing cycle.
              </li>
              <li>
                {config.appName} does not provide partial refunds for unused
                time within a billing period.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">4. Exceptional Cases</h2>
            <p>
              In rare situations, {config.appName} may provide refunds at its
              sole discretion if a service could not be delivered as promised.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">
              5. How to Request a Refund
            </h2>
            <p>
              To request a refund, please contact our support team with your
              order details.
            </p>
            <p className="mt-2">
              Email:{" "}
              <a
                href="mailto:support@reliefy.life"
                className="text-blue-500 hover:underline"
              >
                support@reliefy.life
              </a>
            </p>
            <p className="mt-2">
              Our team will review the request and respond within 3–5 business
              days.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">6. Payment Processing</h2>
            <p>
              Approved refunds will be issued using the original payment method
              and may take 5–10 business days depending on your bank or payment
              provider.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default RefundPolicy;
