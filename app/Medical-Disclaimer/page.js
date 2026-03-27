import Link from "next/link";
import { getSEOTags } from "@/libs/seo";
import config from "@/config";

export const metadata = getSEOTags({
  title: `Medical Disclaimer | ${config.appName}`,
  canonicalUrlRelative: "/Medical-Disclaimer",
});

const MedicalDisclaimer = () => {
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

        <h1 className="text-3xl font-extrabold pb-6">Medical Disclaimer</h1>

        <div className="leading-relaxed space-y-6">
          <p className="text-sm text-base-content/60">
            Last Updated: March 6, 2026
          </p>

          <div>
            <h2 className="font-bold text-lg mb-2">
              1. Not a Medical or Emergency Service
            </h2>
            <p>
              {config.appName} provides access to mental health discussions,
              community support, and coaching services.
            </p>
            <p className="mt-2">
              Our platform is not a medical service, crisis hotline, or
              emergency support provider.
            </p>
            <p className="mt-2">
              The information, discussions, and guidance available on{" "}
              {config.appName} are intended for general mental wellness support
              only and should not be considered medical advice.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">
              2. No Doctor-Patient Relationship
            </h2>
            <p>
              Using {config.appName} or communicating with coaches or community
              members does not create a doctor-patient or therapist-patient
              relationship unless you are explicitly engaging in a professional
              therapy session with a licensed therapist.
            </p>
            <p className="mt-2">
              Community discussions and coach guidance are intended for support
              and education only.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">
              3. Not for Crisis Situations
            </h2>
            <p>
              {config.appName} is not suitable for individuals experiencing a
              mental health crisis.
            </p>
            <p className="mt-2">
              If you are experiencing any of the following, please seek immediate
              help:
            </p>
            <ul className="list-disc list-inside mt-2">
              <li>Thoughts of harming yourself</li>
              <li>Thoughts of harming others</li>
              <li>Severe emotional distress</li>
              <li>Any life-threatening situation</li>
            </ul>
            <p className="mt-2 font-semibold">
              Please contact your local emergency services or a mental health
              crisis hotline immediately.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">
              4. Personal Responsibility
            </h2>
            <p>
              Users are responsible for how they interpret and apply any
              information shared on the platform.
            </p>
            <p className="mt-2">
              {config.appName} does not guarantee outcomes from coaching
              sessions, community advice, or wellness resources.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">5. Community Content</h2>
            <p>
              Community discussions may include opinions and personal experiences
              shared by other users.
            </p>
            <p className="mt-2">
              These views do not represent professional advice or the views of{" "}
              {config.appName}.
            </p>
            <p className="mt-2">
              Users should exercise judgment when interacting with community
              content.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">
              6. Limitation of Liability
            </h2>
            <p>
              By using {config.appName}, you acknowledge that the platform is
              provided for informational and support purposes.
            </p>
            <p className="mt-2">
              {config.appName} is not liable for decisions made based on
              information shared through the platform or community discussions.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-lg mb-2">7. Contact</h2>
            <p>
              If you have questions regarding this disclaimer, please contact:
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

export default MedicalDisclaimer;
