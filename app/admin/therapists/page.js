"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { licenceType } from "@/lib/licenceTypes";

const TABS = ["pending", "approved", "rejected"];
const fmt = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");

function Row({ t, onDone }) {
  const type = licenceType(t.licenseType);
  // Approved therapists who changed their licence or certificate need checking again.
  const needsReview = t.status !== "approved" || !t.licenseVerifiedAt;
  const [checked, setChecked] = useState(false);
  const [note, setNote] = useState(t.reviewNote || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const act = async (action) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/therapists/${t.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, checked, note }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) return setError(json.error || "Failed.");
      onDone();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="rounded-2xl border border-emerald-900/10 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-[#1e2d2a]">
            {t.firstName} {t.lastName}
          </p>
          <p className="text-xs text-[#5c6e6a]">
            {t.email} · {t.phone} · {t.country} · applied {fmt(t.createdAt)}
          </p>
        </div>
        {t.licenseVerifiedAt ? (
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            Verified {fmt(t.licenseVerifiedAt)} by {t.licenseVerifiedBy}
          </span>
        ) : (
          t.status === "approved" && (
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
              Needs verification
            </span>
          )
        )}
      </div>

      <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs text-[#5c6e6a]">Licence type</dt>
          <dd>{type ? type.label : <span className="text-amber-700">Not given (older profile)</span>}</dd>
        </div>
        <div>
          <dt className="text-xs text-[#5c6e6a]">{type?.numberLabel || "Licence"}</dt>
          <dd className="font-mono">{t.license || "—"}</dd>
        </div>
        {t.licenseIssuer && (
          <div>
            <dt className="text-xs text-[#5c6e6a]">{type?.issuerLabel || "Issuer"}</dt>
            <dd>{t.licenseIssuer}</dd>
          </div>
        )}
        <div>
          <dt className="text-xs text-[#5c6e6a]">Certificate</dt>
          <dd>
            {t.certificateUploadedAt ? (
              <a className="link link-primary" href={`/api/admin/therapists/${t.id}/certificate`} target="_blank" rel="noopener noreferrer">
                Open (uploaded {fmt(t.certificateUploadedAt)})
              </a>
            ) : (
              <span className="text-amber-700">Not uploaded</span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#5c6e6a]">Booking link</dt>
          <dd className="break-all">
            {t.calendly ? (
              <a className="link link-primary" href={t.calendly} target="_blank" rel="noopener noreferrer">
                {t.calendly}
              </a>
            ) : (
              <span className="text-amber-700">Not added (members can&apos;t book them yet)</span>
            )}
          </dd>
        </div>
      </dl>

      <div className="mt-4 rounded-xl bg-[#f6f9f7] p-3 text-sm text-[#3d4f4c]">
        {type?.register ? (
          <>
            Check the number and name on the{" "}
            <a className="link link-primary" href={type.register.url} target="_blank" rel="noopener noreferrer">
              {type.register.name}
            </a>{" "}
            register and that they match the certificate.
          </>
        ) : type?.id === "counsellor" ? (
          "No statutory register: check the degree certificate (name, university, psychology/counselling master's). Consider a short video call."
        ) : (
          "Check the certificate against the issuing body's public register."
        )}
      </div>

      {needsReview && (
        <label className="mt-4 flex items-start gap-2 text-sm">
          <input type="checkbox" className="checkbox checkbox-sm mt-0.5" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
          I checked this credential and it matches the person applying.
        </label>
      )}

      <textarea
        className="textarea textarea-bordered mt-3 w-full text-sm"
        rows={2}
        maxLength={1000}
        placeholder="Note to the therapist if rejecting (what to fix)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />

      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}

      <div className="mt-3 flex flex-wrap gap-2">
        {needsReview && (
          <button className="btn btn-sm btn-primary" disabled={busy || !checked} onClick={() => act("approve")}>
            {t.status === "approved" ? "Mark verified" : "Approve"}
          </button>
        )}
        <button className="btn btn-sm btn-outline btn-error" disabled={busy || !note.trim()} onClick={() => act("reject")}>
          {t.status === "approved" ? "Revoke approval" : "Reject"}
        </button>
      </div>
    </li>
  );
}

// Internal page: verify therapist credentials before they can take members.
export default function AdminTherapistsPage() {
  const { status } = useSession();
  const [tab, setTab] = useState("pending");
  const [list, setList] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    setList(null);
    try {
      const res = await fetch(`/api/admin/therapists?status=${tab}`);
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(res.status === 404 ? "This page is only for Reliefy admins." : json.error || "Couldn't load.");
        return;
      }
      setList(json.therapists);
    } catch {
      setError("Network error.");
    }
  }, [tab]);

  useEffect(() => {
    if (status === "authenticated") load();
  }, [status, load]);

  if (status === "loading") return <main className="p-8 text-sm">Loading…</main>;
  if (status !== "authenticated") {
    return (
      <main className="p-8 text-sm">
        <Link className="link" href="/signin?callbackUrl=/admin/therapists">Sign in</Link> to continue.
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1e2d2a]">Therapist verification</h1>
          <p className="mt-1 text-sm text-[#5c6e6a]">Only approved therapists are shown to members.</p>
        </div>
        <Link href="/admin/payouts" className="link text-sm">Payouts →</Link>
      </div>

      <div role="tablist" className="tabs tabs-boxed w-fit">
        {TABS.map((s) => (
          <button key={s} role="tab" className={`tab capitalize ${tab === s ? "tab-active" : ""}`} onClick={() => setTab(s)}>
            {s}
          </button>
        ))}
      </div>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {!error && list === null && <p className="text-sm text-[#5c6e6a]">Loading…</p>}
      {list?.length === 0 && <p className="text-sm text-[#5c6e6a]">No {tab} therapists.</p>}
      {list?.length > 0 && (
        <ul className="space-y-4">
          {list.map((t) => (
            <Row key={t.id} t={t} onDone={load} />
          ))}
        </ul>
      )}
    </main>
  );
}
