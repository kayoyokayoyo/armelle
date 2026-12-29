"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { updateProfileAction } from "@/app/espace-avocat/ops-actions";
import { FeedbackBanner } from "@/components/private/ui";

export function ProfileSettingsForm({
  fullName,
  email,
  phone,
  timezone,
}: {
  fullName: string;
  email: string;
  phone: string | null;
  timezone: string;
}) {
  const router = useRouter();
  const [feedback, setFeedback] = React.useState<{ tone: "success" | "error"; message: string } | null>(null);
  const [busy, setBusy] = React.useState(false);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const res = await updateProfileAction(new FormData(e.currentTarget));
        setBusy(false);
        setFeedback({ tone: res.ok ? "success" : "error", message: res.message });
        if (res.ok) router.refresh();
      }}
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
    >
      {feedback && <FeedbackBanner tone={feedback.tone} message={feedback.message} />}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-navy-900">Nom complet</label>
          <input name="full_name" defaultValue={fullName} required className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy-900">Email (lecture seule)</label>
          <input value={email} readOnly className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy-900">Téléphone</label>
          <input name="phone" defaultValue={phone ?? ""} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy-900">Fuseau horaire</label>
          <select name="timezone" defaultValue={timezone} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm">
            <option value="Africa/Lubumbashi">Africa/Lubumbashi (CAT / UTC+2)</option>
            <option value="Africa/Kinshasa">Africa/Kinshasa (WAT / UTC+1)</option>
            <option value="UTC">UTC</option>
          </select>
        </div>
      </div>
      <button type="submit" disabled={busy} className="rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white">
        Enregistrer
      </button>
    </form>
  );
}
