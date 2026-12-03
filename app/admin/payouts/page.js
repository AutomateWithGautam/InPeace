"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

const DAY_MS = 86400000;

function Copy({ text }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="ml-1 text-xs text-emerald-700 underline-offset-2 hover:underline"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        } catch {
          // Clipboard blocked: the value is still on screen to copy by hand.
        }
      }}
    >
      {done ? "copied" : "copy"}
    </button>
  );
}

// Where to send the money. Flags details changed in the last 3 days: confirm with the
// therapist before paying, in case someone else changed them.
function PayTo({ payout }) {
  if (!payout) return <span className="text-xs font-medium text-amber-700">No payout details yet. Ask them to add them.</span>;
  const recent = payout.updatedAt && Date.now() - new Date(payout.updatedAt).getTime() < 3 * DAY_MS;
  return (
    <div className="space-y-0.5 text-xs">
      <div className="font-medium text-[#1e2d2a]">{payout.accountHolder}</div>
      {payout.method === "upi" ? (
        <div>
          UPI {payout.upiId}
          <Copy text={payout.upiId} />
        </div>
      ) : (
        <>
          <div>
            A/c {payout.accountNumber}
            <Copy text={payout.accountNumber} />
          </div>
          <div>
            IFSC {payout.ifsc}
            <Copy text={payout.ifsc} />
          </div>
        </>
      )}
      {recent && (
        <div className="font-medium text-amber-700">
          Changed {new Date(payout.updatedAt).toLocaleDateString("en-IN")}. Confirm with them before paying.
        </div>
      )}
    </div>
  );
}

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

// Internal page: who Reliefy owes money to, and a way to record a payout once it's sent.
export default function AdminPayoutsPage() {
  const { status } = useSession();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [refs, setRefs] = useState({});
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const res = await fetch("/api/admin/payouts");
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(res.status === 404 ? "This page is only for Reliefy admins." : json.error || "Couldn't load payouts.");
        setData(null);
        return;
      }
      setData(json);
    } catch {
      setError("Network error.");
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated") load();
  }, [status, load]);

  const markPaid = async (p) => {
    const reference = (refs[p.therapistId] || "").trim();
    if (!reference) {
      setMsg("Add the bank/UPI transfer reference first.");
      return;
    }
    if (!window.confirm(`Mark ${inr(p.amount)} as paid to ${p.name}? Only do this after the money has been sent.`)) return;
    setBusy(p.therapistId);
    setMsg("");
    try {
      const res = await fetch("/api/admin/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ therapistId: p.therapistId, reference, expectedAmount: p.amount }),
      });
      const json = await res.json().catch(() => ({}));
      setMsg(res.ok ? `Recorded ${inr(json.amount)} paid to ${p.name}.` : json.error || "Failed.");
      await load();
    } finally {
      setBusy("");
    }
  };

  if (status === "loading") return <main className="p-8 text-sm">Loading…</main>;
  if (status !== "authenticated") {
    return (
      <main className="p-8 text-sm">
        <Link className="link" href="/signin?callbackUrl=/admin/payouts">Sign in</Link> to continue.
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <Link href="/admin/therapists" className="link text-sm">← Therapist verification</Link>
      <div>
        <h1 className="text-2xl font-bold text-[#1e2d2a]">Therapist payouts</h1>
        <p className="mt-1 text-sm text-[#5c6e6a]">
          Send each therapist their amount by bank transfer or UPI, then record the reference here.
        </p>
      </div>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {msg && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{msg}</p>}

      {data && (
        <>
          <div className="grid gap-3 sm:grid-cols-4">
            {[
              ["Received from clients", data.summary.received],
              ["Reliefy fees", data.summary.platformFees],
              ["Owed to therapists now", data.summary.owedNow],
              ["Paid out so far", data.summary.paidOut],
            ].map(([label, v]) => (
              <div key={label} className="rounded-xl border border-emerald-900/10 bg-white px-4 py-3">
                <p className="text-xs text-[#5c6e6a]">{label}</p>
                <p className="text-lg font-semibold text-[#1e2d2a]">{inr(v)}</p>
              </div>
            ))}
          </div>

          {data.payouts.length === 0 ? (
            <p className="text-sm text-[#5c6e6a]">Nothing is owed right now.</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-emerald-900/10 bg-white">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Therapist</th>
                    <th>Payments</th>
                    <th>Since</th>
                    <th>Owed</th>
                    <th>Pay to</th>
                    <th>Transfer reference</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.payouts.map((p) => (
                    <tr key={p.therapistId}>
                      <td>
                        <div className="font-medium">{p.name}</div>
                        <div className="text-xs text-[#5c6e6a]">{p.email}</div>
                      </td>
                      <td>{p.payments}</td>
                      <td>{new Date(p.oldest).toLocaleDateString("en-IN")}</td>
                      <td className="font-semibold">{inr(p.amount)}</td>
                      <td>
                        <PayTo payout={p.payout} />
                      </td>
                      <td>
                        <input
                          className="input input-bordered input-sm w-40"
                          placeholder="UTR / UPI ref"
                          maxLength={120}
                          value={refs[p.therapistId] || ""}
                          onChange={(e) => setRefs((r) => ({ ...r, [p.therapistId]: e.target.value }))}
                        />
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-primary"
                          disabled={busy === p.therapistId}
                          onClick={() => markPaid(p)}
                        >
                          Mark paid
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </main>
  );
}
