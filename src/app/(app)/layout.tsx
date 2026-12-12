import { redirect } from "next/navigation";
import { MobileNav, Sidebar } from "@/components/Navigation";
import { MANAGER } from "@/lib/directory";
import { currentPeriod, periodLabel } from "@/lib/dates";
import { getEmployee, getReview, getTeam, usingSupabase } from "@/lib/store";
import { getSession } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const period = currentPeriod();
  let name: string;
  let title: string;
  let userId: string;
  let filed = 0;
  let total = 0;

  if (session.role === "manager") {
    const team = await getTeam(period);
    name = MANAGER.name;
    title = MANAGER.title;
    userId = MANAGER.id;
    total = team.employees.length;
    filed = team.cycles.filter((c) => c.review).length;
  } else {
    const [employee, review] = await Promise.all([
      getEmployee(session.employeeId),
      getReview(session.employeeId, period),
    ]);
    if (!employee) redirect("/login");
    name = employee.name;
    title = employee.title;
    userId = employee.id;
    total = 1;
    filed = review ? 1 : 0;
  }

  const cycleLabel = periodLabel(period);

  return (
    <div className="min-h-dvh bg-paper">
      <Sidebar
        role={session.role}
        name={name}
        title={title}
        userId={userId}
        cycleLabel={cycleLabel}
        filed={filed}
        total={total}
        live={usingSupabase}
      />
      <MobileNav role={session.role} cycleLabel={cycleLabel} />
      <main className="desk:pl-[252px]">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-8 sm:px-8 lg:px-11 lg:py-11">{children}</div>
      </main>
    </div>
  );
}
