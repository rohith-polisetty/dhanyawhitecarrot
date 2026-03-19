import { redirect } from "next/navigation";
import { BuilderDashboard } from "@/components/recruiter/builder-dashboard";
import { requireRecruiterSession } from "@/lib/auth";
import { getRecruiterDashboardData } from "@/lib/data/recruiter";

export default async function RecruiterDashboardPage() {
  const session = await requireRecruiterSession();
  const data = await getRecruiterDashboardData(session.companyId);

  if (!data) {
    redirect("/recruiter/login");
  }

  return <BuilderDashboard initialData={data} recruiterEmail={session.email} />;
}
