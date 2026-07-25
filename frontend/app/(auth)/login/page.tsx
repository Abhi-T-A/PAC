"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  Shield,
  Eye,
  EyeOff,
  Lock,
  Hash,
  AlertCircle,
  Clock,
  Activity,
  KeyRound,
  CheckCircle2,
  UserCheck,
} from "lucide-react";
import { useSessionStore } from "@/lib/stores/useSessionStore";
import { authApi } from "@/lib/api/auth.api";
import { cn } from "@/lib/utils/cn";

const loginSchema = z.object({
  badge_number: z.string().min(1, "Badge number is required"),
  password: z.string().min(1, "Password is required"),
});
type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { login, setAccessToken, logout } = useSessionStore();
  const [showPassword, setShowPass] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<string>("");

  // Live IST Clock
  useEffect(() => {
    const updateTime = () => {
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
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Clear stale session on login page mount
  useEffect(() => {
    logout();
    if (typeof window !== "undefined") {
      document.cookie =
        "pac_role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;";
      fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    }
  }, [logout]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setServerError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: "Authentication failed" }));
        setServerError(err.detail ?? "Invalid badge number or password. Check badge prefix (SUP001 vs CUP001).");
        return;
      }

      const { access_token } = await res.json();
      setAccessToken(access_token);

      const user = await authApi.me();
      login(access_token, user);

      toast.success(`Access Granted — Welcome, ${user.full_name}`);
      router.push("/");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Login failed";
      setServerError(msg);
    }
  };

  const setDemoCredentials = (badge: string, pass: string, roleName: string) => {
    setValue("badge_number", badge);
    setValue("password", pass);
    setServerError(null);
    toast.info(`Populated ${roleName} credentials (${badge})`);
  };

  return (
    <div className="h-screen max-h-screen w-screen overflow-hidden bg-[#070b14] text-slate-100 flex flex-col justify-between relative select-none font-sans">
      {/* ── Background Cyber Grid & Ambient Beams ───────────────────────── */}
      <div className="absolute inset-0 pointer-events-none z-0 opacity-25">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(rgba(59, 130, 246, 0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(59, 130, 246, 0.15) 1px, transparent 1px)`,
            backgroundSize: "56px 56px",
          }}
        />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-gradient-to-b from-blue-600/20 via-indigo-600/10 to-transparent blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-gradient-to-t from-amber-500/15 via-amber-500/5 to-transparent blur-3xl pointer-events-none" />
      </div>

      {/* ── Background Geographic Mesh Network ──────────────────────────── */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.08] z-0"
        xmlns="http://www.w3.org/2000/svg"
      >
        <pattern id="dot-grid" width="36" height="36" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.5" fill="#3B82F6" />
        </pattern>
        <rect width="100%" height="100%" fill="url(#dot-grid)" />
        <line x1="12%" y1="18%" x2="38%" y2="48%" stroke="#3B82F6" strokeWidth="1.5" strokeDasharray="5 5" />
        <line x1="38%" y1="48%" x2="88%" y2="28%" stroke="#EAB308" strokeWidth="1.5" strokeDasharray="5 5" />
        <line x1="38%" y1="48%" x2="52%" y2="82%" stroke="#3B82F6" strokeWidth="1.5" strokeDasharray="5 5" />
        <circle cx="12%" cy="18%" r="5" fill="#3B82F6" />
        <circle cx="38%" cy="48%" r="7" fill="#EAB308" />
        <circle cx="88%" cy="28%" r="5" fill="#3B82F6" />
        <circle cx="52%" cy="82%" r="6" fill="#3B82F6" />
      </svg>

      {/* ── Top Header Status Bar ───────────────────────────────────────── */}
      <header className="relative z-10 w-full px-6 py-3 shrink-0 flex items-center justify-between border-b border-slate-800/80 bg-slate-950/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 text-xs font-mono font-semibold tracking-wide">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            SECURE GOVERNMENT NETWORK
          </div>
          <span className="hidden sm:inline text-xs font-mono text-slate-400 tracking-wider">
            AES-256-GCM • TLS 1.3
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono text-slate-300">
          <div className="flex items-center gap-2 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-800">
            <Clock size={13} className="text-amber-400" />
            <span className="font-semibold">{currentTime || "SYSTEM CLOCK"}</span>
          </div>
        </div>
      </header>

      {/* ── Main Container: Centered Content Scaled to Fit Viewport ────── */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-4 overflow-y-auto shrink-0">
        <div className="w-full max-w-lg flex flex-col items-center my-auto">
          {/* Official Karnataka State Police Emblem Header */}
          <div className="text-center mb-4 flex flex-col items-center">
            <div className="relative mb-3 group">
              <div className="absolute -inset-2 bg-gradient-to-r from-amber-500/20 via-blue-500/30 to-amber-500/20 rounded-full blur-xl opacity-80 group-hover:opacity-100 transition duration-500" />
              <div className="relative w-24 h-24 md:w-28 md:h-28 flex items-center justify-center drop-shadow-[0_10px_20px_rgba(0,0,0,0.65)]">
                <img
                  src="/ksp_emblem.png"
                  alt="State Emblem of Karnataka"
                  className="w-full h-full object-contain filter drop-shadow-[0_0_14px_rgba(234,179,8,0.35)]"
                />
              </div>
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white mb-1 flex items-center justify-center gap-2.5">
              <span>Police Analytics Core</span>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-blue-950/90 border border-blue-500/50 text-blue-400 shadow-sm">
                PAC
              </span>
            </h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-sm leading-tight font-medium">
              Government of Karnataka • Karnataka State Police
            </p>
            <p className="text-[11px] text-amber-400 font-mono font-semibold mt-0.5 tracking-wider uppercase">
              Authorised Intelligence Platform
            </p>
          </div>

          {/* Stable Glassmorphism Login Card */}
          <div className="w-full bg-slate-900/75 backdrop-blur-xl border border-slate-800/90 border-t-amber-500/80 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.75)] p-6 md:p-8 relative">
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
              <div className="flex items-center justify-between border-b border-slate-800/90 pb-3">
                <div className="flex items-center gap-2">
                  <Activity size={15} className="text-amber-400" />
                  <span className="text-xs font-mono font-bold tracking-widest text-slate-200 uppercase">
                    Officer Authentication
                  </span>
                </div>
              </div>

              {/* Server Error Alert */}
              {serverError && (
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-950/70 border border-red-500/50 text-red-200 text-xs animate-fade-in shadow-inner">
                  <AlertCircle size={16} className="text-red-400 mt-0.5 flex-shrink-0" />
                  <span className="font-medium">{serverError}</span>
                </div>
              )}

              {/* Badge Number Field */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="badge_number"
                  className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between"
                >
                  <span>Badge Number</span>
                </label>
                <div className="relative">
                  <Hash
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />
                  <input
                    id="badge_number"
                    type="text"
                    placeholder="ADMIN001 or SUP001"
                    autoComplete="username"
                    {...register("badge_number")}
                    className={cn(
                      "w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/90 border text-xs md:text-sm font-mono",
                      "text-slate-100 placeholder:text-slate-600 font-semibold",
                      "focus:outline-none transition-all duration-200 shadow-inner",
                      errors.badge_number
                        ? "border-red-500/80 focus:ring-2 focus:ring-red-500/40"
                        : "border-slate-800 hover:border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/35"
                    )}
                  />
                </div>
                {errors.badge_number && (
                  <p className="text-xs text-red-400 font-medium">{errors.badge_number.message}</p>
                )}
              </div>

              {/* Password Field */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="password"
                  className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••••••"
                    autoComplete="current-password"
                    {...register("password")}
                    className={cn(
                      "w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-950/90 border text-xs md:text-sm font-mono",
                      "text-slate-100 placeholder:text-slate-600 font-semibold",
                      "focus:outline-none transition-all duration-200 shadow-inner",
                      errors.password
                        ? "border-red-500/80 focus:ring-2 focus:ring-red-500/40"
                        : "border-slate-800 hover:border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/35"
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors p-1 rounded-lg hover:bg-slate-800/50"
                    tabIndex={-1}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-red-400 font-medium">{errors.password.message}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className={cn(
                  "w-full py-3 rounded-xl font-bold text-xs md:text-sm transition-all duration-200 mt-1 shadow-lg tracking-wide",
                  "bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white",
                  "shadow-blue-600/30 hover:shadow-blue-500/50 hover:scale-[1.005] active:scale-[0.995]",
                  "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100",
                  "focus:outline-none focus:ring-2 focus:ring-blue-500/50 flex items-center justify-center gap-2.5"
                )}
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Verifying Credentials…</span>
                  </>
                ) : (
                  <>
                    <Shield size={16} className="text-amber-300" />
                    <span>Sign In to Intelligence Portal</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>

      {/* ── Footer Legal Notice ────────────────────────────────────────── */}
      <footer className="relative z-10 w-full px-6 py-3 shrink-0 text-center border-t border-slate-900/90 bg-slate-950/70 backdrop-blur-md">
        <p className="text-[11px] md:text-xs text-slate-300 max-w-xl mx-auto leading-normal">
          <span className="text-amber-400 font-bold">LEGAL NOTICE:</span> Access restricted to authorised Karnataka Police personnel. All activities are logged and audited under the IT Act, 2000.
        </p>
        <div className="mt-1 text-[10px] md:text-[11px] font-mono text-slate-400 flex items-center justify-center gap-2.5 flex-wrap">
          <span className="font-semibold">PAC v1.0.0-PROD</span>
          <span>•</span>
          <span>KARNATAKA STATE POLICE INTELLIGENCE LAYER</span>
          <span>•</span>
          <span className="text-emerald-400 font-semibold flex items-center gap-1">
            <CheckCircle2 size={11} className="inline text-emerald-400" /> SYSTEM ONLINE
          </span>
        </div>
      </footer>
    </div>
  );
}
