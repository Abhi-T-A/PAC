"use client";

import { useSessionStore } from "@/lib/stores/useSessionStore";
import OfficerDashboard from "@/modules/dashboard/OfficerDashboard";
import AnalystDashboard from "@/modules/dashboard/AnalystDashboard";
import SupervisorDashboard from "@/modules/dashboard/SupervisorDashboard";
import { HomeIntelligenceDashboard } from "@/modules/dashboard/HomeIntelligenceDashboard";

export default function DashboardPage() {
  const { user } = useSessionStore();

  if (!user) {
    return null;
  }

  // Role-based dashboard router
  switch (user.role) {
    case "officer":
      return <OfficerDashboard />;
    case "analyst":
      return <AnalystDashboard />;
    case "supervisor":
      return <SupervisorDashboard />;
    case "admin":
    default:
      return <HomeIntelligenceDashboard />;
  }
}
