"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils/cn";
import { useSessionStore } from "@/lib/stores/useSessionStore";
import type { UserRole } from "@/types/api.types";
import {
  LayoutDashboard,
  FileText,
  Users,
  Dna,
  Map,
  Network,
  Bot,
  TrendingUp,
  BookOpen,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User as UserIcon,
} from "lucide-react";

interface NavGroup {
  groupName?: string;
  items: Array<{
    href: string;
    label: string;
    icon: React.ElementType;
    roles: UserRole[];
    badge?: string;
    badgeColor?: string;
  }>;
}

const NAVIGATION_GROUPS: NavGroup[] = [
  {
    items: [
      {
        href: "/",
        label: "Dashboard",
        icon: LayoutDashboard,
        roles: ["officer", "analyst", "supervisor", "admin"],
      },
    ],
  },
  {
    groupName: "Investigation",
    items: [
      {
        href: "/crimes",
        label: "Crimes",
        icon: FileText,
        roles: ["officer", "analyst", "supervisor", "admin"],
      },
      {
        href: "/criminals",
        label: "Criminals",
        icon: Users,
        roles: ["officer", "analyst", "supervisor", "admin"],
      },
      {
        href: "/dna",
        label: "Crime DNA",
        icon: Dna,
        roles: ["analyst", "admin"],
        badge: "384D",
        badgeColor: "#3B82F6",
      },
    ],
  },
  {
    groupName: "Intelligence",
    items: [
      {
        href: "/geo",
        label: "Geo Intelligence",
        icon: Map,
        roles: ["analyst", "supervisor", "admin"],
        badge: "PostGIS",
        badgeColor: "#F59E0B",
      },
      {
        href: "/network",
        label: "Network Explorer",
        icon: Network,
        roles: ["analyst", "admin"],
        badge: "Neo4j",
        badgeColor: "#22C55E",
      },
      {
        href: "/assistant",
        label: "AI Assistant",
        icon: Bot,
        roles: ["officer", "analyst", "supervisor", "admin"],
        badge: "RAG",
        badgeColor: "#A855F7",
      },
      {
        href: "/predictions",
        label: "Predictions",
        icon: TrendingUp,
        roles: ["analyst", "supervisor", "admin"],
        badge: "AI",
        badgeColor: "#3B82F6",
      },
    ],
  },
  {
    items: [
      {
        href: "/reports",
        label: "Reports",
        icon: BookOpen,
        roles: ["officer", "analyst", "supervisor", "admin"],
      },
    ],
  },
  {
    items: [
      {
        href: "/admin",
        label: "Administration",
        icon: Settings,
        roles: ["admin"],
        badge: "SYS",
        badgeColor: "#EF4444",
      },
    ],
  },
];

interface SidebarProps {
  collapsed?: boolean;
  setCollapsed?: (fn: (c: boolean) => boolean) => void;
}

export function Sidebar({ collapsed = false, setCollapsed }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useSessionStore();
  const [internalCollapsed, setInternalCollapsed] = useState(false);

  const isCollapsed = setCollapsed ? collapsed : internalCollapsed;
  const toggleCollapse = () => {
    if (setCollapsed) {
      setCollapsed((c) => !c);
    } else {
      setInternalCollapsed((c) => !c);
    }
  };

  const role = (user?.role ?? "officer") as UserRole;

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      logout();
      router.push("/login");
    }
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <aside
      className={cn(
        "app-shell-sidebar flex flex-col bg-[#0D1626] border-r border-[#253448] transition-all duration-200 select-none z-40",
        isCollapsed ? "w-[68px]" : "w-[260px]"
      )}
    >
      {/* ── Official Karnataka Police Emblem & Branding ────────────────── */}
      <div className="p-4 border-b border-[#253448] flex items-center justify-between bg-[#0B1220]/90">
        {!isCollapsed ? (
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-slate-950 border border-amber-500/40 p-0.5 flex items-center justify-center shrink-0 shadow-sm overflow-hidden">
              <img
                src="/ksp_emblem.png"
                alt="State Emblem of Karnataka"
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold text-white tracking-wider font-mono">
                  PAC
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-blue-950 text-blue-400 border border-blue-500/40">
                  KSP
                </span>
              </div>
              <p className="text-[11px] font-semibold text-slate-200 leading-tight truncate">
                Police Analytics Core
              </p>
              <p className="text-[9px] font-mono text-amber-400/90 leading-tight tracking-tight mt-0.5 truncate">
                Government of Karnataka
              </p>
              <p className="text-[9px] font-mono text-slate-400 leading-tight truncate">
                Karnataka State Police
              </p>
            </div>
          </div>
        ) : (
          <div className="w-9 h-9 rounded-lg bg-slate-950 border border-amber-500/40 p-0.5 mx-auto flex items-center justify-center overflow-hidden">
            <img
              src="/ksp_emblem.png"
              alt="KSP Emblem"
              className="w-full h-full object-contain"
            />
          </div>
        )}

        <button
          onClick={toggleCollapse}
          className={cn(
            "p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E293B] border border-transparent hover:border-[#253448] transition-colors shrink-0",
            isCollapsed && "mx-auto mt-2"
          )}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </div>

      {/* ── Navigation Group Items ────────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-3">
        {NAVIGATION_GROUPS.map((group, groupIdx) => {
          const visibleItems = group.items.filter((item) =>
            item.roles.includes(role)
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={groupIdx} className="flex flex-col gap-1">
              {group.groupName && !isCollapsed && (
                <div className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                  {group.groupName}
                </div>
              )}
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center rounded-lg transition-all duration-150 group font-medium",
                      isCollapsed ? "justify-center p-2.5" : "gap-3 px-3 py-2.5",
                      active
                        ? "bg-[#2563EB]/20 text-[#3B82F6] border border-[#2563EB]/50 font-semibold shadow-sm"
                        : "text-slate-400 hover:text-slate-100 hover:bg-[#1E293B]/70 border border-transparent"
                    )}
                    title={isCollapsed ? item.label : undefined}
                  >
                    <Icon
                      size={17}
                      className={cn(
                        "shrink-0 transition-colors",
                        active
                          ? "text-[#3B82F6]"
                          : "text-slate-400 group-hover:text-slate-200"
                      )}
                    />
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 text-xs truncate">
                          {item.label}
                        </span>
                        {item.badge && (
                          <span
                            className="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded"
                            style={{
                              color: item.badgeColor,
                              backgroundColor: `${item.badgeColor}18`,
                              border: `1px solid ${item.badgeColor}35`,
                            }}
                          >
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* ── Bottom Section: Logged-in Officer Information & Logout ─────── */}
      {user && (
        <div className="p-3 border-t border-[#253448] bg-[#0B1220]/90">
          {!isCollapsed ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#1E293B] border border-[#253448] flex items-center justify-center shrink-0">
                  <UserIcon size={16} className="text-[#3B82F6]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-white truncate leading-tight">
                    {user.full_name}
                  </p>
                  <div className="flex items-center gap-1 text-[10px] font-mono text-slate-400 mt-0.5">
                    <span className="text-amber-400 font-bold uppercase">
                      {user.role}
                    </span>
                    <span>•</span>
                    <span>{user.badge_number}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-md bg-red-950/40 hover:bg-red-950/80 border border-red-500/30 text-red-400 text-xs font-mono font-semibold transition-colors mt-1"
              >
                <LogOut size={13} />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div
                className="w-8 h-8 rounded-lg bg-[#1E293B] border border-[#253448] flex items-center justify-center text-xs font-bold text-[#3B82F6]"
                title={`${user.full_name} (${user.badge_number})`}
              >
                {user.full_name.charAt(0).toUpperCase()}
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-md bg-red-950/40 hover:bg-red-950/80 border border-red-500/30 text-red-400 transition-colors"
                title="Sign Out"
              >
                <LogOut size={13} />
              </button>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
