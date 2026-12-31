"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { updateProfileAction } from "@/app/espace-avocat/ops-actions";
import {
  FeedbackBanner,
  LoadingButton,
  Panel,
  inputClass,
  selectClass,
} from "@/components/private/ui";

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
  const [feedback, setFeedback] = React.useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [busy, setBusy] = React.useState(false);

  return (
    <Panel
      title="Informations du compte"
      description="Ces informations identifient votre profil dans l'espace privé."
    >
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setFeedback(null);
          const res = await updateProfileAction(new FormData(e.currentTarget));
          setBusy(false);
          setFeedback({
            tone: res.ok ? "success" : "error",
            message: res.message,
          });
          if (res.ok) router.refresh();
        }}
        className="space-y-4"
      >
        {feedback && (
          <FeedbackBanner tone={feedback.tone} message={feedback.message} />
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-full-name"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Nom complet
            </label>
            <input
              id="profile-full-name"
              name="full_name"
              defaultValue={fullName}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="profile-email"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Email (lecture seule)
            </label>
            <input
              id="profile-email"
              value={email}
              readOnly
              className={`${inputClass} bg-surface text-muted`}
            />
          </div>
          <div>
            <label
              htmlFor="profile-phone"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Téléphone
            </label>
            <input
              id="profile-phone"
              name="phone"
              defaultValue={phone ?? ""}
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="profile-timezone"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Fuseau horaire
            </label>
            <select
              id="profile-timezone"
              name="timezone"
              defaultValue={timezone}
              className={selectClass}
            >
              <option value="Africa/Lubumbashi">
                Africa/Lubumbashi (CAT / UTC+2)
              </option>
              <option value="Africa/Kinshasa">
                Africa/Kinshasa (WAT / UTC+1)
              </option>
              <option value="UTC">UTC</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end border-t border-border-subtle pt-4">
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
    </Panel>
  );
}
