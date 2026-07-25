"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Plus, FileText, RefreshCw, Bot, Shield, MapPin } from "lucide-react";
import { useSessionStore } from "@/lib/stores/useSessionStore";
import { crimesApi } from "@/lib/api/crimes.api";
import { IntelCard } from "@/components/intelligence/IntelCard";
import { RiskBadge } from "@/components/intelligence/RiskBadge";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import { CRIME_TYPE_LABELS, CRIME_STATUS_LABELS, STALE_TIME } from "@/lib/utils/constants";
import { severityToRiskLevel } from "@/lib/utils/riskLevel";
import { format } from "date-fns";
import type { CrimeListItem } from "@/types/api.types";

export default function OfficerDashboard() {
  const { user } = useSessionStore();

  const userDistrict = user?.district || "Bengaluru Urban";

  // 1. Officer registered cases
  const { data: myCasesData, isLoading: loadingMyCases } = useQuery({
    queryKey: ["crimes", "my-cases", user?.id],
    queryFn: () => crimesApi.myCases({ page: 1, page_size: 20 }),
    staleTime: STALE_TIME.crimes,
  });

  // 2. All District cases from PostgreSQL Database
  const { data: districtCrimesData, isLoading: loadingDistrictCrimes } = useQuery({
    queryKey: ["crimes", "district-list", userDistrict],
    queryFn: async () => {
      const res = await crimesApi.list({ page_size: 20, district: userDistrict });
      return res;
    },
    staleTime: STALE_TIME.crimes,
  });

  const myCasesItems: CrimeListItem[] = myCasesData?.items || [];
  const districtRes = districtCrimesData as any;
  const districtItems: CrimeListItem[] = Array.isArray(districtRes)
    ? districtRes
    : districtRes?.items || [];

  // If officer has registered cases, show theirs; otherwise display district FIRs from database
  const hasMyCases = myCasesItems.length > 0;
  const activeDisplayCases = hasMyCases ? myCasesItems : districtItems;
  const totalCasesCount = hasMyCases
    ? (myCasesData?.total || myCasesItems.length)
    : (districtRes?.total || districtItems.length);

  const openCases = activeDisplayCases.filter((c) => !["solved", "closed"].includes(c.status));
  const closedCases = activeDisplayCases.filter((c) => ["solved", "closed"].includes(c.status));

  return (
    <div className="p-6 flex flex-col gap-6 max-w-6xl font-sans select-none text-slate-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#253448] pb-5">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">
            Good {getGreeting()}, {user?.full_name.split(" ")[0] || "Officer"}
          </h1>
          <p className="text-xs text-slate-400 mt-1 flex items-center gap-2 font-mono">
            <MapPin size={13} className="text-amber-400" />
            <span>{userDistrict}</span>
            <span>·</span>
            <span>{user?.police_station || "Station HQ"}</span>
            <span>·</span>
            <span className="font-bold text-amber-400">{user?.badge_number || "OFF001"}</span>
          </p>
        </div>

        <Link
          href="/crimes/new"
          className="flex items-center gap-2 px-4 py-2 bg-[#2563EB] hover:bg-blue-600 text-white text-xs font-mono font-bold rounded-lg transition-colors shadow-md w-fit"
        >
          <Plus size={15} />
          Register New FIR
        </Link>
      </div>

      {/* KPI Row — Live Database Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <IntelCard
          title={hasMyCases ? "Total My Cases" : `${userDistrict} Cases`}
          value={totalCasesCount}
          icon={<FileText size={16} />}
          severity="info"
        />
        <IntelCard
          title="Open Cases"
          value={openCases.length}
          icon={<RefreshCw size={16} />}
          severity={openCases.length > 5 ? "high" : "moderate"}
        />
        <IntelCard
          title="Resolved Cases"
          value={closedCases.length}
          icon={<FileText size={16} />}
          severity="low"
        />
        <IntelCard
          title="AI Assistant"
          value="Ready"
          icon={<Bot size={16} />}
          severity="info"
          href="/assistant"
        />
      </div>

      {/* Real Cases Table */}
      <div className="pac-card flex flex-col gap-4 border-[#253448] bg-[#131C28]">
        <div className="flex items-center justify-between border-b border-[#253448] pb-3">
          <div className="flex items-center gap-2">
            <Shield size={16} className="text-[#3B82F6]" />
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-white">
              {hasMyCases
                ? "My Registered Cases"
                : `Active Cases in ${userDistrict} (${totalCasesCount} Records)`}
            </h2>
          </div>
          <Link href="/crimes" className="text-xs font-mono text-blue-400 hover:text-blue-300">
            View All ({totalCasesCount}) →
          </Link>
        </div>

        {loadingMyCases || loadingDistrictCrimes ? (
          <LoadingSkeleton variant="table" />
        ) : activeDisplayCases.length === 0 ? (
          <div className="py-12 text-center">
            <FileText size={32} className="text-slate-600 mx-auto mb-3" />
            <p className="text-xs text-slate-400 font-mono">No cases registered yet in database.</p>
            <Link href="/crimes/new" className="text-xs text-blue-400 font-mono hover:underline mt-1 inline-block">
              Register your first FIR →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="pac-table">
              <thead>
                <tr>
                  <th>FIR Number</th>
                  <th>Crime Type</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>District</th>
                  <th>Police Station</th>
                  <th>Occurred Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {activeDisplayCases.map((crime) => (
                  <tr key={crime.id}>
                    <td className="font-mono font-bold text-blue-400">{crime.fir_number}</td>
                    <td className="font-medium text-white uppercase">
                      {CRIME_TYPE_LABELS[crime.crime_type] || crime.crime_type?.replace(/_/g, " ")}
                    </td>
                    <td>
                      <RiskBadge level={severityToRiskLevel(crime.severity)} size="sm" />
                    </td>
                    <td>
                      <span className="text-xs font-mono text-emerald-400 font-semibold uppercase">
                        {CRIME_STATUS_LABELS[crime.status] || crime.status}
                      </span>
                    </td>
                    <td className="text-slate-300">{crime.district}</td>
                    <td className="text-slate-400 font-mono text-xs">{crime.police_station || "Station HQ"}</td>
                    <td className="text-slate-400 font-mono text-xs">
                      {crime.occurred_at ? format(new Date(crime.occurred_at), "dd MMM yyyy") : "Recent"}
                    </td>
                    <td>
                      <Link
                        href={`/crimes/${crime.id}`}
                        className="text-xs font-mono text-blue-400 hover:text-blue-300 font-bold"
                      >
                        View Dossier →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* AI Quick Launch */}
      <div className="pac-card border-blue-500/30 bg-[#0D1626]">
        <div className="flex items-start gap-3">
          <Bot size={20} className="text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-xs font-mono font-bold text-white mb-1">AI Investigation Assistant</p>
            <p className="text-xs text-slate-300 mb-3">
              Ask about case status, crime patterns, or get operational recommendations for your district.
            </p>
            <Link
              href="/assistant"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-semibold rounded-lg bg-[#2563EB]/20 text-[#3B82F6] border border-[#2563EB]/40 hover:bg-[#2563EB]/30 transition-colors"
            >
              Open Assistant →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}
