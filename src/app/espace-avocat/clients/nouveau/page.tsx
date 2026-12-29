import { requireLawyer } from "@/lib/auth/session";
import { NewClientPageForm } from "@/components/private/lawyer/new-client-page-form";

export const metadata = { title: "Nouveau client" };

export default async function NewClientPage() {
  await requireLawyer();
  return <NewClientPageForm />;
}
