import type { Metadata } from "next";
import { Suspense } from "react";
import { Dashboard } from "@/components/admin/dashboard";
import { AdminInbox } from "@/components/admin/inbox";
import { AdminPage } from "@/components/admin/page-shell";
import { TrafficPulse } from "@/components/admin/trafego/pulse";

export const metadata: Metadata = {
  title: "Painel",
  robots: { index: false, follow: false },
};

export default function AdminHomePage() {
  return (
    <AdminPage>
      <Suspense fallback={null}>
        <AdminInbox />
      </Suspense>
      <TrafficPulse />
      <Suspense fallback={null}>
        <Dashboard />
      </Suspense>
    </AdminPage>
  );
}
