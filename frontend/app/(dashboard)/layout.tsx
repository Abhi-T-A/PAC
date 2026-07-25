"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { useSessionStore } from "@/lib/stores/useSessionStore";
import { authApi } from "@/lib/api/auth.api";
import { initPacClientTokenStore } from "@/lib/api/pacClient";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { accessToken, setAccessToken, setUser, logout } = useSessionStore();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    initPacClientTokenStore({ accessToken, setAccessToken, logout });
  }, [accessToken, setAccessToken, logout]);

  const { isLoading } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      if (!accessToken) {
        const refreshRes = await fetch("/api/auth/refresh", { method: "POST" });
        if (!refreshRes.ok) {
          router.push("/login");
          return null;
        }
        const { access_token } = await refreshRes.json();
        setAccessToken(access_token);
      }
      const user = await authApi.me();
      setUser(user);
      return user;
    },
    enabled: true,
    retry: false,
    staleTime: 300_000,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0B1220]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-400 font-mono">Authenticating Officer Session…</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`app-shell ${collapsed ? "sidebar-collapsed" : ""}`}>
      <Topbar />
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <main className="app-shell-content">
        {children}
      </main>
    </div>
  );
}
