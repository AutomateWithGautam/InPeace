import Link from "next/link";
import { getSEOTags } from "@/libs/seo";
import config from "@/config";

export const metadata = getSEOTags({
  title: `Privacy Policy | ${config.appName}`,
  canonicalUrlRelative: "/privacy-policy",
});

const PrivacyPolicy = () => {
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

        <h1 className="text-3xl font-extrabold pb-6">Privacy Policy</h1>

        <div className="leading-relaxed space-y-6">
          <p className="text-sm text-base-content/60">
            Last Updated: December 2, 2026
          </p>

          <p>Welcome to {config.appName}.</p>
          <p>
            {config.appName} is committed to protecting your privacy and
            maintaining a safe environment for individuals seeking mental
            wellness support.
          </p>
          <p>
            This Privacy Policy explains how we collect, use, store, and protect
            your information when you use our website, services, and community
            platforms.
          </p>
          <p>
            By accessing or using {config.appName}, you agree to the practices
            described in this policy.
          </p>

          <div>
            <h2 className="font-bold text-lg mb-2">
              1. Information We Collect
            </h2>

            <h3 className="font-semibold mt-3 mb-1">Personal Information</h3>
            <p>
              When you register, purchase a plan, or interact with our services,
              we may collect:
            </p>
            <ul className="list-disc list-inside mt-2">
              <li>Name</li>
              <li>Email address</li>
              <li>Country or region</li>
              <li>Age group</li>
              <li>Gender (optional)</li>
              <li>Therapy preferences and intake responses</li>
              <li>Communication preferences</li>
            </ul>
            <p className="mt-2">
              This information helps us personalize your experience and connect
              you with appropriate support.
            </p>

            <h3 className="font-semibold mt-3 mb-1">Payment Information</h3>
            <p>
              Payments are processed by secure third-party payment providers.
            </p>
            <p className="mt-2">
              {config.appName} does not store credit card, debit card, or
              banking information on its servers. Payment providers may store and
              process this data according to their own privacy policies.
            </p>

            <h3 className="font-semibold mt-3 mb-1">Community Content</h3>
            <p>
              If you participate in community features (such as chat rooms,
              discussion groups, or forums), the information you share may be
              visible to other users.
            </p>
            <ul className="list-disc list-inside mt-2">
              <li>
                You may choose to participate using anonymous usernames or
                aliases.
              </li>
              <li>
                Please avoid sharing sensitive personal information in public
                community spaces.
              </li>
            </ul>

            <h3 className="font-semibold mt-3 mb-1">Usage Information</h3>
            <p>
              We may automatically collect certain information when you visit our
              website, including:
            </p>
            <ul className="list-disc list-inside mt-2">
              <li>Device type</li>
              <li>Browser type</li>
              <li>IP address</li>
              <li>Pages visited</li>
              <li>Time spent on the platform</li>
              <li>Referral sources</li>
            </ul>
            <p className="mt-2">
              This information helps us improve our platform and user
              experience.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">
              2. How We Use Your Information
            </h2>
            <p>We may use the information we collect to:</p>
            <ul className="list-disc list-inside mt-2">
              <li>Provide and operate the {config.appName} platform</li>
              <li>Match users with therapists or coaches</li>
              <li>Process subscriptions and payments</li>
              <li>Provide customer support</li>
              <li>Improve our services and user experience</li>
              <li>Send important service-related updates</li>
              <li>
                Maintain safety and moderation within the community
              </li>
              <li>Prevent fraud, abuse, or misuse of the platform</li>
            </ul>
            <p className="mt-2 font-semibold">
              We do not sell personal user data to third parties.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">
              3. Cookies and Tracking Technologies
            </h2>
            <p>
              {config.appName} may use cookies and similar technologies to
              improve website performance and understand how users interact with
              our platform.
            </p>
            <p className="mt-2">Cookies may help us:</p>
            <ul className="list-disc list-inside mt-2">
              <li>Remember user preferences</li>
              <li>Maintain login sessions</li>
              <li>Analyze website traffic</li>
              <li>Improve service performance</li>
            </ul>
            <p className="mt-2">
              Users can control cookie preferences through their browser
              settings.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">
              4. Third-Party Services
            </h2>
            <p>
              {config.appName} may rely on trusted third-party services to
              operate parts of the platform, including:
            </p>
            <ul className="list-disc list-inside mt-2">
              <li>Payment processors (Cashfree)</li>
              <li>Email communication providers</li>
              <li>Google, if you choose Google sign-in, and Google Meet for therapy sessions</li>
              <li>
                Anthropic, our AI provider, if you use the optional AI wellness companion. Your messages, and the
                check-ins and habits you agree to share with it, are sent to Anthropic to write replies. The companion
                is off until you agree, and you can delete the conversation at any time.
              </li>
              <li>Analytics services</li>
              <li>Community platforms</li>
            </ul>
            <p className="mt-2">
              These providers may process limited data necessary to perform
              their services but are required to protect user data.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">5. Data Security</h2>
            <p>
              {config.appName} implements reasonable administrative, technical,
              and organizational measures to protect user information from
              unauthorized access, loss, misuse, or disclosure.
            </p>
            <p className="mt-2">
              However, no internet-based service can guarantee complete
              security.
            </p>
            <p className="mt-2">
              Users are responsible for maintaining the confidentiality of their
              accounts and login credentials.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">6. Data Retention</h2>
            <p>
              We retain user information only for as long as necessary to:
            </p>
            <ul className="list-disc list-inside mt-2">
              <li>Provide services</li>
              <li>Comply with legal obligations</li>
              <li>Resolve disputes</li>
              <li>Enforce our policies</li>
            </ul>
            <p className="mt-2">
              Users may request deletion of their data at any time.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">7. Your Rights</h2>
            <p>
              Depending on your location, you may have the right to:
            </p>
            <ul className="list-disc list-inside mt-2">
              <li>Access personal data we hold about you</li>
              <li>Request corrections to inaccurate data</li>
              <li>Request deletion of your personal data</li>
              <li>Withdraw consent for certain data processing</li>
            </ul>
            <p className="mt-2">
              To exercise these rights, please contact us using the information
              below.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">
              8. Children&apos;s Privacy
            </h2>
            <p>
              {config.appName} services are intended for individuals 18 years of
              age or older.
            </p>
            <p className="mt-2">
              We do not knowingly collect personal information from individuals
              under 18.
            </p>
            <p className="mt-2">
              If we discover that such information has been collected, it will be
              removed promptly.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">
              9. International Users
            </h2>
            <p>
              {config.appName} may be accessed by users from different
              countries. By using our services, you acknowledge that your
              information may be processed and stored in countries where data
              protection laws may differ from those in your jurisdiction.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">
              10. Changes to This Privacy Policy
            </h2>
            <p>
              We may update this Privacy Policy from time to time to reflect
              changes in our services, legal requirements, or business
              practices.
            </p>
            <p className="mt-2">
              Users will be notified of significant updates via email or through
              notices on the website.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">
              11. Contact Information
            </h2>
            <p>
              If you have any questions about this Privacy Policy or how your
              data is handled, please contact us:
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
            <p>
              Website:{" "}
              <a
                href="https://reliefy.life"
                className="text-blue-500 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://reliefy.life
              </a>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default PrivacyPolicy;
