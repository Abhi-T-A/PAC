"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  LogOut,
  Shield,
  ChevronDown,
  Bell,
  Clock,
  Filter,
} from "lucide-react";
import { useSessionStore } from "@/lib/stores/useSessionStore";

const SEARCH_CATEGORIES = [
  { id: "fir", label: "Search FIR" },
  { id: "criminal", label: "Search Criminal" },
  { id: "vehicle", label: "Search Vehicle" },
  { id: "phone", label: "Search Mobile Number" },
  { id: "weapon", label: "Search Weapon" },
] as const;

type SearchCategory = typeof SEARCH_CATEGORIES[number]["id"];

export function Topbar() {
  const router = useRouter();
  const { user, logout } = useSessionStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState<SearchCategory>("fir");
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>("");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone: "Asia/Kolkata",
      };
      setCurrentTime(now.toLocaleString("en-IN", options) + " IST");
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;

    if (category === "fir" || q.match(/^FIR/i)) {
      router.push(`/crimes?search=${encodeURIComponent(q)}`);
    } else if (category === "criminal") {
      router.push(`/criminals?search=${encodeURIComponent(q)}`);
    } else {
      router.push(`/crimes?search=${encodeURIComponent(q)}`);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      logout();
      router.push("/login");
    }
  };

  return (
    <header className="app-shell-topbar flex items-center justify-between px-6 bg-[#0D1626] border-b border-[#253448] z-50 select-none">
      {/* ── Left: Global Category Search Bar ─────────────────────────── */}
      <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
        <div className="relative flex items-center bg-[#0B1220] border border-[#253448] rounded-lg focus-within:border-[#2563EB] focus-within:ring-1 focus-within:ring-[#2563EB]/40 transition-all">
          <div className="flex items-center gap-1 px-3 border-r border-[#253448] text-slate-400 py-1.5">
            <Filter size={13} className="text-amber-400" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as SearchCategory)}
              className="bg-transparent text-xs font-mono text-slate-300 focus:outline-none cursor-pointer pr-1"
            >
              {SEARCH_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-[#131C28] text-white">
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="relative flex items-center">
            <Search size={15} className="absolute left-3 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Enter query for ${SEARCH_CATEGORIES.find((c) => c.id === category)?.label}…`}
              className="w-72 md:w-96 pl-9 pr-4 py-1.5 bg-transparent text-xs font-mono text-white placeholder-slate-500 focus:outline-none"
            />
          </div>
        </div>
      </form>

      {/* ── Center: Title & Live System Status ───────────────────────── */}
      <div className="hidden lg:flex items-center gap-2.5 text-slate-300 font-mono">
        <Shield size={14} className="text-[#2563EB]" />
        <span className="text-xs font-bold tracking-wider uppercase text-white">
          Police Analytics Core
        </span>
        <span className="text-slate-600">•</span>
        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          LIVE SYSTEM ONLINE
        </span>
      </div>

      {/* ── Right: Notifications, Live Clock, Officer Profile ────────── */}
      <div className="flex items-center gap-4">
        {/* Live IST Date/Clock */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-slate-300 bg-[#0B1220] border border-[#253448] px-3 py-1.5 rounded-lg">
          <Clock size={13} className="text-amber-400" />
          <span>{currentTime || "IST CLOCK"}</span>
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setNotificationsOpen((v) => !v)}
            className="relative p-2 rounded-lg bg-[#0B1220] border border-[#253448] text-slate-300 hover:text-white hover:border-slate-700 transition-colors"
            title="Intelligence Alerts"
          >
            <Bell size={16} />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#EF4444] text-[9px] font-mono font-bold text-white flex items-center justify-center border border-[#0D1626]">
              3
            </span>
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-[#131C28] border border-[#253448] rounded-xl shadow-2xl z-50 animate-fade-in p-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#253448] mb-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                  AI Intelligence Alerts
                </span>
                <span className="text-[10px] font-mono text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-500/30">
                  3 New
                </span>
              </div>
              <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
                <div className="p-2.5 rounded-lg bg-[#0B1220] border border-amber-500/30 text-xs">
                  <p className="font-semibold text-amber-300">Emerging Hotspot Detected</p>
                  <p className="text-slate-400 text-[11px] mt-0.5">Bengaluru Urban • Vehicle Theft Cluster (+24% surge)</p>
                </div>
                <div className="p-2.5 rounded-lg bg-[#0B1220] border border-red-500/30 text-xs">
                  <p className="font-semibold text-red-400">Repeat Offender Alert</p>
                  <p className="text-slate-400 text-[11px] mt-0.5">Criminal KAR-CR-012 active near Shivajinagar</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
