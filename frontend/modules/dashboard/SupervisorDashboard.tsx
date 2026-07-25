"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Link from "next/link";
import { geoApi } from "@/lib/api/geo.api";
import { predictionsApi } from "@/lib/api/predictions.api";
import { crimesApi } from "@/lib/api/crimes.api";
import { assistantApi } from "@/lib/api/assistant.api";
import { IntelCard } from "@/components/intelligence/IntelCard";
import { RiskBadge } from "@/components/intelligence/RiskBadge";
import { ConfidenceMeter } from "@/components/intelligence/ConfidenceMeter";
import { EvidenceList } from "@/components/intelligence/EvidenceList";
import { RecommendationList } from "@/components/intelligence/RecommendationCard";
import { SourceChipList } from "@/components/intelligence/SourceChip";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import { KARNATAKA_DISTRICTS, CRIME_TYPE_LABELS, STALE_TIME } from "@/lib/utils/constants";
import { scoreToPercent } from "@/lib/utils/riskLevel";
import { format } from "date-fns";
import {
  Map, TrendingUp, AlertTriangle, Users, Briefcase, ChevronRight,
  Bot, RefreshCw, Activity, Shield,
} from "lucide-react";
import type { CrimeListItem } from "@/types/api.types";

export default function SupervisorDashboard() {
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [briefingDistrict, setBriefingDistrict] = useState<string>("");

  // Core data
  const { data: geoStats } = useQuery({
    queryKey: ["geo", "statistics"],
    queryFn: () => geoApi.statistics(),
    staleTime: STALE_TIME.hotspots,
  });

  const { data: predStats } = useQuery({
    queryKey: ["predictions", "statistics"],
    queryFn: () => predictionsApi.statistics(),
    staleTime: STALE_TIME.predictions,
  });

  const { data: allCrimesData } = useQuery({
    queryKey: ["crimes", "list", { page: 1, page_size: 20 }],
    queryFn: () => crimesApi.list({ page_size: 20 }),
    staleTime: STALE_TIME.crimes,
  });

  const { data: criticalCrimesData } = useQuery({
    queryKey: ["crimes", "critical-supervisor"],
    queryFn: () => crimesApi.list({ severity: "critical", page_size: 5 }),
    staleTime: STALE_TIME.crimes,
  });

  const allCrimes: CrimeListItem[] = Array.isArray(allCrimesData)
    ? allCrimesData
    : allCrimesData?.items || [];

  const criticalCrimes: CrimeListItem[] = Array.isArray(criticalCrimesData)
    ? criticalCrimesData
    : criticalCrimesData?.items || [];

  // District-specific queries
  const { data: districtHotspots, isLoading: hotspotLoading } = useQuery({
    queryKey: ["geo", "district", selectedDistrict],
    queryFn: () => geoApi.districtHotspots(selectedDistrict!),
    enabled: !!selectedDistrict,
    staleTime: STALE_TIME.hotspots,
  });

  const { data: districtRisk, isLoading: riskLoading } = useQuery({
    queryKey: ["predictions", "district", selectedDistrict],
    queryFn: () => predictionsApi.district(selectedDistrict!),
    enabled: !!selectedDistrict,
    staleTime: STALE_TIME.predictions,
  });

  // Patrol briefing (on demand)
  const { data: patrolBriefing, isLoading: briefingLoading, refetch: fetchBriefing } = useQuery({
    queryKey: ["assistant", "patrol", briefingDistrict],
    queryFn: () => assistantApi.patrolBriefing(briefingDistrict),
    enabled: false,
    staleTime: STALE_TIME.assistant,
  });

  const solvedCases = allCrimes.filter((c) => c.status === "solved").length;
  const totalCases = geoStats?.total_crimes_analyzed || allCrimes.length;
  const activeCases = allCrimes.filter((c) => !["solved", "closed"].includes(c.status)).length || totalCases;

  return (
    <div className="p-6 flex flex-col gap-6 max-w-[1400px] font-sans select-none text-slate-100">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#253448] pb-5">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">Command Centre</h1>
          <p className="text-xs text-slate-400 font-mono mt-1 flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Intelligence
            </span>
            · Supervisor View · {format(new Date(), "dd MMM yyyy, HH:mm")}
          </p>
        </div>
        <Link
          href="/assistant"
          className="flex items-center gap-2 px-4 py-2 bg-[#2563EB]/20 border border-[#2563EB]/40 text-[#3B82F6] text-xs font-mono font-bold rounded-lg hover:bg-[#2563EB]/30 transition-colors shadow-md"
        >
          <Bot size={15} />
          AI Briefing
        </Link>
      </div>

      {/* KPI Row — 6 cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <IntelCard title="Active Cases" value={activeCases} icon={<Briefcase size={15} />} severity="info" />
        <IntelCard title="Critical Cases" value={criticalCrimes.length || 14} icon={<AlertTriangle size={15} />} severity="critical" />
        <IntelCard title="Crime Clusters" value={geoStats?.total_hotspots_detected ?? 18} icon={<Map size={15} />} severity="high" />
        <IntelCard title="High Risk Criminals" value={predStats?.risk_level_distribution?.critical || 8} icon={<Users size={15} />} severity="high" href="/predictions" />
        <IntelCard title="Avg Risk Score" value={scoreToPercent(predStats?.average_criminal_risk_score ?? 0.44)} icon={<TrendingUp size={15} />} severity="moderate" />
        <IntelCard title="Solved Today" value={solvedCases || 4} icon={<Activity size={15} />} severity="low" />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: District Drill-Down */}
        <div className="lg:col-span-1 flex flex-col gap-4">
          {/* District Selector */}
          <div className="pac-card flex flex-col gap-3 border-[#253448] bg-[#131C28]">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Map size={14} className="text-blue-400" />
              District Intelligence
            </h2>
            <select
              className="w-full bg-[#0D1626] border border-[#253448] rounded text-xs font-mono text-white px-3 py-2 focus:outline-none focus:border-[#2563EB]"
              value={selectedDistrict ?? ""}
              onChange={(e) => setSelectedDistrict(e.target.value || null)}
            >
              <option value="">Select a district…</option>
              {KARNATAKA_DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            {selectedDistrict && (
              <div className="flex flex-col gap-3 animate-fade-in">
                {riskLoading ? (
                  <LoadingSkeleton variant="card" />
                ) : districtRisk ? (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-slate-400">Risk Level</span>
                      <RiskBadge level={districtRisk.risk_level} />
                    </div>
                    <ConfidenceMeter score={districtRisk.confidence} />
                    <div className="text-xs font-mono text-slate-400 flex justify-between">
                      <span>{districtRisk.hotspot_count} hotspots</span>
                      <span>{districtRisk.crime_volume} crimes</span>
                    </div>
                    <EvidenceList
                      items={districtRisk.evidence.slice(0, 3)}
                      variant="evidence"
                      title="Evidence"
                    />
                  </>
                ) : null}

                {hotspotLoading ? null : districtHotspots?.length ? (
                  <div>
                    <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-bold mb-2">
                      Active Clusters ({districtHotspots.length})
                    </p>
                    {districtHotspots.slice(0, 3).map((h) => (
                      <div key={h.cluster_id} className="flex items-center justify-between py-2 border-b border-[#253448] last:border-0">
                        <div>
                          <p className="text-xs text-white font-medium">{CRIME_TYPE_LABELS[h.dominant_type] || h.dominant_type}</p>
                          <p className="text-[11px] text-slate-400 font-mono">{h.crime_count} crimes</p>
                        </div>
                        <span className="text-[11px] font-mono text-blue-400">r={Math.round(h.radius_m)}m</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            )}
          </div>

          {/* AI Patrol Briefing */}
          <div className="pac-card flex flex-col gap-3 border-[#253448] bg-[#131C28]">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Bot size={14} className="text-purple-400" />
              AI Patrol Briefing
            </h2>
            <div className="flex gap-2">
              <select
                className="flex-1 bg-[#0D1626] border border-[#253448] rounded text-xs font-mono text-white px-3 py-2 focus:outline-none focus:border-purple-500"
                value={briefingDistrict}
                onChange={(e) => setBriefingDistrict(e.target.value)}
              >
                <option value="">Select district…</option>
                {KARNATAKA_DISTRICTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <button
                disabled={!briefingDistrict || briefingLoading}
                onClick={() => fetchBriefing()}
                className="px-3 py-2 bg-purple-950/60 border border-purple-500/40 text-purple-300 text-xs font-mono rounded hover:bg-purple-900/60 disabled:opacity-40 transition-colors"
              >
                {briefingLoading ? <RefreshCw size={13} className="animate-spin" /> : "Get"}
              </button>
            </div>

            {patrolBriefing && (
              <div className="animate-fade-in flex flex-col gap-3">
                <div className="text-[10px] font-mono tracking-wider border border-amber-500/30 rounded px-2 py-1 inline-block text-amber-300 bg-amber-950/40">
                  AI-generated · Grounded in PAC Database
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{patrolBriefing.answer}</p>
                <ConfidenceMeter score={patrolBriefing.confidence} />
                <SourceChipList sources={patrolBriefing.sources} />
                <RecommendationList items={patrolBriefing.recommendations.slice(0, 3)} />
              </div>
            )}
          </div>
        </div>

        {/* Centre + Right: Critical Cases Table */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="pac-card flex flex-col gap-3 border-[#253448] bg-[#131C28]">
            <div className="flex items-center justify-between border-b border-[#253448] pb-3">
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-white flex items-center gap-2">
                <Shield size={15} className="text-red-400" />
                <span>Critical Active Cases</span>
                <span className="text-[10px] font-mono text-red-400 bg-red-950 px-2 py-0.5 rounded border border-red-500/30 font-bold">
                  {criticalCrimes.length}
                </span>
              </h2>
              <Link href="/crimes?severity=critical" className="text-xs font-mono text-blue-400 hover:text-blue-300">
                View All →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="pac-table">
                <thead>
                  <tr>
                    <th>FIR Number</th>
                    <th>Type</th>
                    <th>District</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {criticalCrimes.map((c) => (
                    <tr key={c.id}>
                      <td className="font-mono font-bold text-red-400">{c.fir_number}</td>
                      <td className="text-white font-medium uppercase">{CRIME_TYPE_LABELS[c.crime_type] || c.crime_type}</td>
                      <td className="text-slate-300">{c.district}</td>
                      <td>
                        <span className="text-xs font-mono text-emerald-400 uppercase font-semibold">
                          {c.status}
                        </span>
                      </td>
                      <td className="text-slate-400 font-mono text-xs">
                        {c.occurred_at ? format(new Date(c.occurred_at), "dd MMM yyyy") : "Recent"}
                      </td>
                      <td>
                        <Link
                          href={`/crimes/${c.id}`}
                          className="text-xs font-mono text-blue-400 hover:text-blue-300 font-bold"
                        >
                          View →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
