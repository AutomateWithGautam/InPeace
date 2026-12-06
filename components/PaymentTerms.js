import Link from "next/link";

// Shown next to every "pay" button: what the member agrees to by paying.
export default function PaymentTerms({ className = "", monthly = false }) {
  const link = "font-medium text-emerald-800 underline underline-offset-2";
  return (
    <p className={`text-center text-[11.5px] leading-relaxed text-[#5c6e6a] ${className}`}>
      {monthly && (
        <>
          You pay your first month today, then the same amount each month until you cancel (cancel anytime from your
          dashboard).{" "}
        </>
      )}
      By paying you agree to our{" "}
      <Link href="/tos" target="_blank" className={link}>Terms</Link>,{" "}
      <Link href="/Refund-Policy" target="_blank" className={link}>Refund policy</Link> and{" "}
      <Link href="/privacy-policy" target="_blank" className={link}>Privacy policy</Link>. Reliefy isn&apos;t a crisis
      service: in an emergency call your local emergency number (in India, 14416 or 112).
    </p>
  );
}
