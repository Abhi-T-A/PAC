"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { geoApi } from "@/lib/api/geo.api";
import { predictionsApi } from "@/lib/api/predictions.api";
import { crimesApi } from "@/lib/api/crimes.api";
import { IntelCard } from "@/components/intelligence/IntelCard";
import { RiskBadge } from "@/components/intelligence/RiskBadge";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import { CRIME_TYPE_LABELS, STALE_TIME } from "@/lib/utils/constants";
import { severityToRiskLevel, scoreToPercent } from "@/lib/utils/riskLevel";
import { format } from "date-fns";
import {
  Map, TrendingUp, AlertTriangle, Dna, Network, BarChart2,
} from "lucide-react";
import type { CrimeListItem } from "@/types/api.types";

export default function AnalystDashboard() {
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

  const { data: recentCrimes, isLoading: crimesLoading } = useQuery({
    queryKey: ["crimes", "list", { page: 1, page_size: 10 }],
    queryFn: () => crimesApi.list({ page_size: 10 }),
    staleTime: STALE_TIME.crimes,
  });

  const { data: criticalCrimes } = useQuery({
    queryKey: ["crimes", "critical"],
    queryFn: () => crimesApi.list({ severity: "critical", page_size: 5 }),
    staleTime: STALE_TIME.crimes,
  });

  const recentItems: CrimeListItem[] = Array.isArray(recentCrimes)
    ? recentCrimes
    : recentCrimes?.items || [];

  const criticalItems: CrimeListItem[] = Array.isArray(criticalCrimes)
    ? criticalCrimes
    : criticalCrimes?.items || [];

  const totalCrimes = Array.isArray(recentCrimes)
    ? (geoStats?.total_crimes_analyzed || recentCrimes.length)
    : (recentCrimes?.total || geoStats?.total_crimes_analyzed || 0);

  const avgRisk = predStats?.average_criminal_risk_score ?? 0.44;
  const criticalCount = criticalItems.length || predStats?.risk_level_distribution?.critical || 0;

  return (
    <div className="p-6 flex flex-col gap-6 max-w-7xl font-sans select-none text-slate-100">
      <div>
        <h1 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">Crime Intelligence Dashboard</h1>
        <p className="text-xs text-slate-400 font-mono mt-1">Analyst view · Real-time PAC intelligence & graph analytics</p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <IntelCard
          title="Total Crimes"
          value={totalCrimes}
          icon={<BarChart2 size={15} />}
          severity="info"
        />
        <IntelCard
          title="Crime Clusters"
          value={geoStats?.total_hotspots_detected ?? 18}
          icon={<Map size={15} />}
          severity="moderate"
          href="/geo"
        />
        <IntelCard
          title="Avg Risk Score"
          value={scoreToPercent(avgRisk)}
          icon={<TrendingUp size={15} />}
          severity={avgRisk > 0.6 ? "high" : avgRisk > 0.3 ? "moderate" : "low"}
          href="/predictions"
        />
        <IntelCard
          title="Critical Profiles"
          value={criticalCount}
          icon={<AlertTriangle size={15} />}
          severity="critical"
          href="/predictions"
        />
        <IntelCard
          title="Top District"
          value={geoStats?.top_hotspot_district ?? "Bengaluru Urban"}
          icon={<Map size={15} />}
          severity="high"
        />
        <IntelCard
          title="Network Explorer"
          value="Active"
          icon={<Network size={15} />}
          severity="low"
          href="/network"
        />
      </div>

      {/* Two column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Crimes Table */}
        <div className="pac-card flex flex-col gap-3 border-[#253448] bg-[#131C28]">
          <div className="flex items-center justify-between border-b border-[#253448] pb-2.5">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-white">Recent FIRs</h2>
            <Link href="/crimes" className="text-xs font-mono text-blue-400 hover:text-blue-300">View all →</Link>
          </div>
          {crimesLoading ? <LoadingSkeleton variant="table" /> : (
            <div className="overflow-x-auto">
              <table className="pac-table">
                <thead>
                  <tr>
                    <th>FIR Number</th>
                    <th>Type</th>
                    <th>Severity</th>
                    <th>District</th>
                  </tr>
                </thead>
                <tbody>
                  {recentItems.slice(0, 8).map((c) => (
                    <tr key={c.id}>
                      <td><span className="font-mono text-blue-400 font-bold text-xs">{c.fir_number}</span></td>
                      <td className="text-xs text-white uppercase">{CRIME_TYPE_LABELS[c.crime_type] || c.crime_type?.replace(/_/g, " ")}</td>
                      <td><RiskBadge level={severityToRiskLevel(c.severity)} size="sm" /></td>
                      <td className="text-xs font-mono text-slate-300">{c.district}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Critical Cases */}
        <div className="pac-card flex flex-col gap-3 border-[#253448] bg-[#131C28]">
          <div className="flex items-center justify-between border-b border-[#253448] pb-2.5">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <span>Critical Active Cases</span>
              <span className="text-[10px] font-mono text-red-400 bg-red-950 px-2 py-0.5 rounded border border-red-500/30 font-bold">
                {criticalItems.length}
              </span>
            </h2>
            <Link href="/crimes?severity=critical" className="text-xs font-mono text-blue-400 hover:text-blue-300">View all →</Link>
          </div>
          {criticalItems.length > 0 ? (
            <div className="flex flex-col gap-2">
              {criticalItems.map((c) => (
                <Link
                  key={c.id}
                  href={`/crimes/${c.id}`}
                  className="flex items-center justify-between p-3 rounded-lg border border-red-500/30 bg-red-950/20 hover:bg-red-950/40 transition-colors group"
                >
                  <div>
                    <p className="text-xs font-mono text-red-400 font-bold">{c.fir_number}</p>
                    <p className="text-xs text-slate-300 mt-0.5">{CRIME_TYPE_LABELS[c.crime_type] || c.crime_type} · {c.district}</p>
                  </div>
                  <span className="text-xs font-mono text-slate-400">
                    {c.occurred_at ? format(new Date(c.occurred_at), "dd MMM") : "Recent"}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-xs font-mono text-slate-400">No critical cases found</div>
          )}
        </div>
      </div>

      {/* Module Quick Access */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { href: "/dna", label: "Crime DNA", desc: "Similarity search & 384D embeddings", icon: Dna, colour: "#3B82F6" },
          { href: "/geo", label: "Geo Intel", desc: "Hotspot clusters & PostGIS mapping", icon: Map, colour: "#F59E0B" },
          { href: "/network", label: "Network", desc: "Neo4j criminal network graph", icon: Network, colour: "#22C55E" },
          { href: "/predictions", label: "Predictions", desc: "Risk scores & ML forecasts", icon: TrendingUp, colour: "#A855F7" },
        ].map((m) => {
          const Icon = m.icon;
          return (
            <Link
              key={m.href}
              href={m.href}
              className="pac-card border-[#253448] bg-[#131C28] hover:border-blue-500/50 transition-all flex flex-col gap-1.5"
            >
              <Icon size={20} style={{ color: m.colour }} />
              <p className="text-xs font-mono font-bold text-white">{m.label}</p>
              <p className="text-[11px] text-slate-400">{m.desc}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
