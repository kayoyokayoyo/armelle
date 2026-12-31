"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { updateProfileAction } from "@/app/espace-avocat/ops-actions";
import { FeedbackBanner, LoadingButton } from "@/components/private/ui";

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
      className="space-y-4 rounded-xl border border-border-subtle bg-white p-5 sm:p-6 shadow-[var(--shadow-card)]"
    >
      {feedback && <FeedbackBanner tone={feedback.tone} message={feedback.message} />}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="profile-full-name" className="block text-xs font-semibold text-foreground">
            Nom complet
          </label>
          <input
            id="profile-full-name"
            name="full_name"
            defaultValue={fullName}
            required
            className="mt-1.5 w-full rounded-md border border-border-strong bg-white px-3 py-2 text-sm text-foreground focus:border-action-500 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="profile-email" className="block text-xs font-semibold text-foreground">
            Email (lecture seule)
          </label>
          <input
            id="profile-email"
            value={email}
            readOnly
            className="mt-1.5 w-full rounded-md border border-border-subtle bg-surface px-3 py-2 text-sm text-muted"
          />
        </div>
        <div>
          <label htmlFor="profile-phone" className="block text-xs font-semibold text-foreground">
            Téléphone
          </label>
          <input
            id="profile-phone"
            name="phone"
            defaultValue={phone ?? ""}
            className="mt-1.5 w-full rounded-md border border-border-strong bg-white px-3 py-2 text-sm text-foreground focus:border-action-500 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="profile-timezone" className="block text-xs font-semibold text-foreground">
            Fuseau horaire
          </label>
          <select
            id="profile-timezone"
            name="timezone"
            defaultValue={timezone}
            className="mt-1.5 w-full rounded-md border border-border-strong bg-white px-3 py-2 text-sm text-foreground focus:border-action-500 focus:outline-none"
          >
            <option value="Africa/Lubumbashi">Africa/Lubumbashi (CAT / UTC+2)</option>
            <option value="Africa/Kinshasa">Africa/Kinshasa (WAT / UTC+1)</option>
            <option value="UTC">UTC</option>
          </select>
        </div>
      </div>
      <div className="pt-1">
        <LoadingButton
          type="submit"
          loading={busy}
          loadingText="Enregistrement…"
          className="btn-primary"
        >
          Enregistrer
        </LoadingButton>
      </div>
    </form>
  );
}
