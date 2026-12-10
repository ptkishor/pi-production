import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import Sidebar from "@/components/admin/Sidebar";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (session?.user?.role !== "OWNER") {
    redirect("/login?callbackUrl=/admin");
  }

  return (
    <div className="grid min-h-screen md:grid-cols-[240px_1fr]">
      <Sidebar />
      <main className="bg-ivory p-6 md:p-10">{children}</main>
    </div>
  );
}
