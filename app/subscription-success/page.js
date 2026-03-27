"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import config from "@/config";

function SuccessContent() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status");
  const email = searchParams.get("email");

  if (status === "error") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base-200 px-4">
        <div className="max-w-md w-full bg-base-100 rounded-2xl shadow-lg p-8 text-center">
          <div className="text-5xl mb-4">&#x26A0;&#xFE0F;</div>
          <h1 className="text-2xl font-bold mb-3">Something Went Wrong</h1>
          <p className="text-base-content/70 mb-6">
            We couldn&apos;t verify your subscription. Please contact us at{" "}
            <a href="mailto:support@reliefy.life" className="link link-primary">
              support@reliefy.life
            </a>{" "}
            for help.
          </p>
          <Link href="/" className="btn btn-primary">
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  if (status === "pending") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base-200 px-4">
        <div className="max-w-md w-full bg-base-100 rounded-2xl shadow-lg p-8 text-center">
          <div className="text-5xl mb-4">&#x23F3;</div>
          <h1 className="text-2xl font-bold mb-3">Authorization Pending</h1>
          <p className="text-base-content/70 mb-6">
            Your subscription is being processed by the bank. This usually takes
            a few minutes. You&apos;ll receive a confirmation email once it&apos;s
            active.
          </p>
          <Link href="/" className="btn btn-primary">
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 px-4">
      <div className="max-w-lg w-full bg-base-100 rounded-2xl shadow-lg p-8 text-center">
        <div className="text-5xl mb-4">&#x1F389;</div>
        <h1 className="text-2xl font-bold mb-3">
          Welcome to {config.appName} Community!
        </h1>
        <p className="text-base-content/70 mb-6">
          Your subscription is active. We&apos;ve sent a welcome email
          {email ? ` to ${email}` : ""} with your Discord invite link and
          community guidelines.
        </p>

        <div className="bg-base-200 rounded-xl p-5 mb-6 text-left">
          <h3 className="font-semibold mb-3">Next Steps:</h3>
          <ol className="space-y-2 list-decimal list-inside text-sm text-base-content/80">
            <li>Check your email for the Discord invite link</li>
            <li>Join the Discord server</li>
            <li>
              You&apos;ll be assigned the <strong>Community Member</strong> role
            </li>
            <li>Start connecting with the community!</li>
          </ol>
        </div>

        <div className="flex gap-3 justify-center">
          {process.env.NEXT_PUBLIC_DISCORD_INVITE_LINK && (
            <a
              href={process.env.NEXT_PUBLIC_DISCORD_INVITE_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              Join Discord
            </a>
          )}
          <Link href="/" className="btn btn-outline">
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SubscriptionSuccess() {
  return (
    <Suspense fallback={<p className="text-center mt-20">Loading...</p>}>
      <SuccessContent />
    </Suspense>
  );
}
