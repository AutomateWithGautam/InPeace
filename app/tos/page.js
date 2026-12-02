import Link from "next/link";
import { getSEOTags } from "@/libs/seo";
import config from "@/config";

export const metadata = getSEOTags({
  title: `Terms and Conditions | ${config.appName}`,
  canonicalUrlRelative: "/tos",
});

const TOS = () => {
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

        <h1 className="text-3xl font-extrabold pb-6">
          Terms and Conditions for {config.appName}
        </h1>

        <div className="leading-relaxed space-y-6">
          <p className="text-sm text-base-content/60">Last Updated: December 2, 2026</p>
          
          <p>Welcome to {config.appName}.</p>
          
          <p>These Terms and conditions (&quot;Terms&quot;) govern your use of our website, platform, and services. By accessing or using {config.appName}, you agree to these Terms.</p>

          <div>
            <h2 className="font-bold text-lg mb-2">1. About Our Services</h2>
            <p>{config.appName} provides online mental health support services, which may include:</p>
            <ul className="list-disc list-inside mt-2">
              <li>Access to a moderated mental health community</li>
              <li>General guidance from coaches</li>
              <li>Optional 1:1 sessions with therapists or coaches</li>
            </ul>
            <p className="mt-2">Our services are intended for emotional support and guidance only.</p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">2. Not Medical or Emergency Care</h2>
            <p>{config.appName} does NOT provide medical advice, diagnosis, or emergency mental health services.</p>
            <p className="mt-2">If you are experiencing a mental health emergency or are in immediate danger, please contact your local emergency services or a crisis helpline immediately.</p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">3. Community Use & Anonymous Participation</h2>
            <p>Users may participate anonymously in community spaces. You agree to:</p>
            <ul className="list-disc list-inside mt-2">
              <li>Treat others with respect</li>
              <li>Avoid harassment, hate speech, or harmful content</li>
              <li>Not encourage self-harm or violence</li>
            </ul>
            <p className="mt-2">We reserve the right to moderate content and suspend or terminate accounts that violate these rules.</p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">4. Coaches & Therapists</h2>
            <ul className="list-disc list-inside">
              <li>Coaches provide general guidance and support, not therapy.</li>
              <li>Therapists provide professional services only through scheduled 1:1 sessions.</li>
              <li>Any advice shared in community chats is general in nature and not personalized therapy.</li>
            </ul>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">5. Payments, Subscriptions & Refunds</h2>
            <p>Some services require payment and may be offered as one-time purchases or subscriptions.</p>
            <ul className="list-disc list-inside mt-2">
              <li>Subscriptions renew automatically unless canceled.</li>
              <li>Payments are processed through third-party payment providers.</li>
              <li>Completed sessions are non-refundable.</li>
              <li>Failed payments may result in loss of access.</li>
            </ul>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">6. Session Booking & Cancellations</h2>
            <ul className="list-disc list-inside">
              <li>Sessions are subject to availability.</li>
              <li>Missed sessions or late cancellations may not be refunded.</li>
              <li>Rescheduling policies are communicated at the time of booking.</li>
            </ul>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">7. User Responsibility</h2>
            <p>You are responsible for:</p>
            <ul className="list-disc list-inside mt-2">
              <li>The information you share on the platform</li>
              <li>Your interactions with other users and professionals</li>
              <li>Understanding that outcomes vary and no results are guaranteed</li>
            </ul>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">8. Account Suspension or Termination</h2>
            <p>We may suspend or terminate access if:</p>
            <ul className="list-disc list-inside mt-2">
              <li>These Terms are violated</li>
              <li>Payments fail</li>
              <li>The platform is misused</li>
            </ul>
            <p className="mt-2">No refunds will be issued in such cases.</p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">9. Privacy</h2>
            <p>Your privacy is important to us. We do not sell personal data. Community conversations may be moderated for safety. Please refer to our Privacy Policy for more details.</p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">10. Changes to These Terms</h2>
            <p>We may update these Terms from time to time. Continued use of the platform means you accept the updated Terms.</p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">11. Contact</h2>
            <p>If you have questions about these Terms, contact us at:</p>
            <p className="mt-1">{config.resend.supportEmail}</p>
          </div>

          <p className="mt-4">Thank you for using {config.appName}.</p>
        </div>
      </div>
    </main>
  );
};

export default TOS;
