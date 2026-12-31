import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import { TasksManager } from "@/components/private/lawyer/tasks-manager";

export const metadata = { title: "Tâches & délais" };

export default async function TasksPage() {
  await requireLawyer();
  const supabase = await createSupabaseServerClient();

  let tasks: Parameters<typeof TasksManager>[0]["tasks"] = [];
  let cases: Parameters<typeof TasksManager>[0]["cases"] = [];

  if (supabase) {
    const [tRes, cRes] = await Promise.all([
      supabase
        .from("tasks")
        .select("id, title, description, priority, status, due_at, is_legal_deadline, legal_cases(reference, title)")
        .order("due_at", { ascending: true, nullsFirst: false }),
      supabase.from("legal_cases").select("id, reference, title").order("updated_at", { ascending: false }),
    ]);
    tasks = (tRes.data ?? []) as unknown as typeof tasks;
    cases = cRes.data ?? [];
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Organisation"
        title="Tâches et échéances"
        description="Suivi opérationnel des diligences et validation des délais juridiques."
      />
      <TasksManager tasks={tasks} cases={cases} />
    </div>
  );
}
