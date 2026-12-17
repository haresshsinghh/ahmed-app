"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Phone,
  Lock,
  Store,
  Shield,
  Users,
  Sparkles,
  ArrowRight,
  Zap,
  Gift,
  Layers,
  BarChart3,
  ChevronLeft,
} from "lucide-react";

const DEMO_ACCOUNTS = [
  {
    label: "Super Admin",
    mobile: "+91 8452084924",
    mobileValue: "8452084924",
    password: "admin123",
    dot: "bg-purple-500",
  },
  {
    label: "Shop Admin",
    mobile: "+91 9876543211",
    mobileValue: "9876543211",
    password: "shop123",
    dot: "bg-blue-500",
  },
];

/* ─── Points Count-Up (rewards card) ─── */
function CountUp({ target, duration = 1600 }: { target: number; duration?: number }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setVal(Math.floor((1 - Math.pow(1 - p, 3)) * target));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target, duration]);
  return <>{val.toLocaleString("en-IN")}</>;
}

export default function LoginPage() {
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const fillDemo = (account: (typeof DEMO_ACCOUNTS)[number]) => {
    setError("");
    setMobile(account.mobileValue);
    setPassword(account.password);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        mobile,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid mobile number or password");
      } else {
        router.push("/admin/dashboard");
        router.refresh();
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex antialiased">
      {/* ============ LEFT: Branding panel ============ */}
      <div className="hidden lg:flex lg:w-[52%] relative overflow-hidden bg-gradient-to-br from-[#7047EB] to-[#3B82F6]">
        {/* Soft white orbs — same softness as main page hero */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute -top-24 -right-24 w-[440px] h-[440px] rounded-full animate-float-slow"
            style={{
              background:
                "radial-gradient(circle, rgba(255,255,255,0.22) 0%, transparent 65%)",
              filter: "blur(50px)",
            }}
          />
          <div
            className="absolute bottom-[-120px] left-[10%] w-[380px] h-[380px] rounded-full animate-float-delayed"
            style={{
              background:
                "radial-gradient(circle, rgba(255,255,255,0.14) 0%, transparent 65%)",
              filter: "blur(50px)",
            }}
          />
          <div
            className="absolute top-1/3 left-[45%] w-[260px] h-[260px] rounded-full animate-pulse-glow"
            style={{
              background:
                "radial-gradient(circle, rgba(251,191,36,0.28) 0%, transparent 70%)",
              filter: "blur(40px)",
            }}
          />
          {/* Subtle grid pattern */}
          <div
            className="absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
            }}
          />
        </div>

        <div className="relative z-10 flex flex-col justify-between p-10 xl:p-14 w-full">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl glass-card flex items-center justify-center shadow-lg">
              <Store className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1
                className="text-white font-extrabold text-2xl tracking-tight leading-none"
                style={{ fontFamily: "var(--font-poppins)" }}
              >
                Guppshup
              </h1>
              <p className="text-white/50 text-[11px] font-semibold tracking-[0.2em] uppercase mt-1">
                Loyalty Platform
              </p>
            </div>
          </div>

          {/* Middle: headline + phone mockup + features */}
          <div className="grid grid-cols-[1.2fr_1fr] gap-10 items-center my-10">
            <div>
              <div className="inline-flex items-center gap-2 glass-card rounded-full px-4 py-2 mb-6 animate-scale-in">
                <Layers className="w-3.5 h-3.5 text-amber-300" />
                <span className="text-white/90 text-xs font-semibold tracking-wide">
                  Har Business ke liye
                </span>
              </div>

              <h2
                className="text-white text-5xl xl:text-[3.4rem] font-extrabold leading-[1.05] tracking-tight mb-5"
                style={{ fontFamily: "var(--font-poppins)" }}
              >
                Loyal Customers,{" "}
                <span className="animate-gradient bg-gradient-to-r from-amber-200 via-white to-purple-100 bg-clip-text text-transparent">
                  Happy Business
                </span>
              </h2>

              <p className="text-white/60 text-[15px] leading-relaxed max-w-[300px] mb-8">
                Points, scratch cards, referral aur auto WhatsApp — sab kuch ek
                hi platform par. Har customer wapas aaye.
              </p>

              {/* Feature pills */}
              <div className="space-y-3">
                {[
                  { icon: Users, text: "Customers & Points", sub: "Profiles, history & spend" },
                  { icon: Gift, text: "Rewards & Gifts", sub: "Scratch cards & redemptions" },
                  { icon: BarChart3, text: "Sales & Reports", sub: "Transactions, points & trends" },
                ].map(({ icon: Icon, text, sub }, i) => (
                  <div
                    key={text}
                    className="glass-card rounded-2xl p-4 flex items-center gap-4 animate-slide-right hover:bg-white/15 transition-colors cursor-default"
                    style={{ animationDelay: `${i * 0.12}s` }}
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-white/25 to-white/10 flex items-center justify-center border border-white/20 shrink-0">
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">{text}</p>
                      <p className="text-white/45 text-xs mt-0.5">{sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Floating golden loyalty card */}
            <div className="relative hidden xl:block animate-float">
              <div className="absolute -inset-8 bg-gradient-to-br from-amber-400/25 to-white/10 rounded-[3rem] blur-2xl" />
              <div
                className="relative w-[300px] rounded-3xl p-5 shadow-2xl border border-amber-200/60"
                style={{
                  background:
                    "linear-gradient(145deg, #FDE68A 0%, #F5C542 45%, #F59E0B 100%)",
                }}
              >
                {/* Card header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-white/40 flex items-center justify-center">
                      <Store className="w-4 h-4 text-amber-900" />
                    </div>
                    <div>
                      <p className="text-amber-900 text-xs font-bold">Guppshup Loyalty</p>
                      <p className="text-amber-800/70 text-[9px] font-semibold tracking-wide">PREMIUM MEMBER</p>
                    </div>
                  </div>
                  <Sparkles className="w-4 h-4 text-amber-900/50" />
                </div>

                {/* Points */}
                <div className="mt-5 bg-white/35 rounded-2xl p-4 border border-white/50">
                  <p className="text-amber-800/80 text-[10px] font-bold uppercase tracking-wider">
                    Available Points
                  </p>
                  <div className="flex items-end gap-1.5 mt-1">
                    <span className="text-4xl font-extrabold text-amber-900 leading-none">
                      <CountUp target={1250} />
                    </span>
                    <span className="text-amber-800/70 text-xs mb-1">pts</span>
                  </div>
                  <div className="mt-3 h-1.5 rounded-full bg-amber-900/15 overflow-hidden">
                    <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-amber-500 to-pink-400" />
                  </div>
                  <p className="text-amber-800/70 text-[9px] mt-1.5 font-medium">
                    250 pts to your next reward
                  </p>
                </div>

                {/* Rewards */}
                <div className="mt-3 space-y-2">
                  {[
                    { icon: Zap, label: "Bonus Points", value: "+150", color: "from-amber-400 to-orange-500" },
                    { icon: Gift, label: "Gift Card", value: "₹199", color: "from-emerald-400 to-green-500" },
                  ].map(({ icon: Icon, label, value, color }) => (
                    <div
                      key={label}
                      className="flex items-center justify-between bg-white/30 rounded-xl px-3 py-2.5 border border-white/40"
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-8 h-8 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center shadow`}
                        >
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-amber-900/80 text-xs font-semibold">{label}</span>
                      </div>
                      <span className="text-amber-900 text-xs font-extrabold">{value}</span>
                    </div>
                  ))}
                </div>

                {/* Scratch card */}
                <div className="mt-3">
                  <div className="relative rounded-xl overflow-hidden h-[72px]">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/45 to-amber-300/40" />
                    <div className="relative h-full p-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-white/50 flex items-center justify-center border border-white/60">
                          <Sparkles className="w-4 h-4 text-amber-800" />
                        </div>
                        <div>
                          <p className="text-amber-900 text-[11px] font-bold">Scratch Card</p>
                          <p className="text-amber-800/70 text-[9px]">Tap to reveal reward</p>
                        </div>
                      </div>
                      <div className="mt-2 h-1.5 rounded-full bg-amber-900/20 overflow-hidden">
                        <div className="h-full w-2/3 rounded-full bg-white/80" />
                      </div>
                    </div>
                    {/* scratch overlay */}
                    <div
                      className="absolute top-0 right-0 w-1/2 h-full"
                      style={{
                        background:
                          "radial-gradient(circle at 30% 30%, #8a8f9e 0%, #5b5f6e 45%, #3a3d4a 100%)",
                        opacity: 0.5,
                        maskImage: "linear-gradient(to left, transparent 0%, black 35%)",
                        WebkitMaskImage: "linear-gradient(to left, transparent 0%, black 35%)",
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Floating chips */}
              <div className="absolute -left-16 top-14 glass-card-dark rounded-2xl p-3 animate-float-delayed shadow-xl">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md">
                    <Zap className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-gray-900 text-xs font-bold">Points Earned</p>
                    <p className="text-gray-500 text-[11px]">+500 this week</p>
                  </div>
                </div>
              </div>
              <div className="absolute -right-14 bottom-24 glass-card-dark rounded-2xl p-3 animate-float shadow-xl">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center shadow-md">
                    <Gift className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-gray-900 text-xs font-bold">Gift Redeemed</p>
                    <p className="text-gray-500 text-[11px]">Gift card • ₹199</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between">
            <p className="text-white/30 text-xs">&copy; 2026 Guppshup Loyalty Platform</p>
            <div className="flex items-center gap-2 text-white/40 text-xs">
              <Shield className="w-3.5 h-3.5" />
              <span>Secure &amp; Trusted</span>
            </div>
          </div>
        </div>
      </div>

      {/* ============ RIGHT: Login form ============ */}
      <div className="w-full lg:w-[48%] flex items-center justify-center p-6 sm:p-10 relative overflow-hidden bg-[#F7F8FC]">
        {/* Soft decorative blob behind form */}
        <div
          className="absolute -top-32 -right-32 w-[420px] h-[420px] rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(112,71,235,0.08) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-40 -left-40 w-[380px] h-[380px] rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(59,130,246,0.07) 0%, transparent 70%)",
          }}
        />

        <div className="w-full max-w-[400px] relative z-10">
          {/* Mobile logo (lg:hidden context) */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#7047EB] to-[#3B82F6] flex items-center justify-center shadow-lg shadow-purple-300/50">
              <Store className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-extrabold text-xl text-gray-900" style={{ fontFamily: "var(--font-poppins)" }}>
                Guppshup <span className="text-[#7047EB]">Loyalty</span>
              </h1>
              <p className="text-gray-400 text-[10px] font-semibold tracking-wide -mt-0.5">
                Har Business ke liye
              </p>
            </div>
          </div>

          {/* Back to home */}
          <Link
            href="/"
            className="lg:hidden flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#7047EB] mb-5 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Homepage par wapas jaayein
          </Link>

          {/* Back to home — desktop */}
          <Link
            href="/"
            className="hidden lg:flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-[#7047EB] mb-4 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Homepage par wapas
          </Link>

          {/* Card */}
          <div className="bg-white rounded-3xl shadow-xl shadow-gray-300/30 border border-gray-100 p-7 sm:p-8">
            <div className="mb-7">
              <div className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-600 text-xs font-bold px-3 py-1.5 rounded-full mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                Business Dashboard
              </div>
              <h2
                className="text-[1.65rem] font-extrabold text-gray-900 mb-1.5"
                style={{ fontFamily: "var(--font-poppins)" }}
              >
                Welcome back 👋
              </h2>
              <p className="text-gray-500 text-sm">
                Apne business ke loyalty program ko manage karein
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 text-sm p-3.5 rounded-2xl flex items-center gap-2.5 animate-slide-down">
                  <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-red-500">!</span>
                  </div>
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="mobile" className="text-[13px] font-semibold text-gray-700">
                  Mobile Number
                </Label>
                <div className="relative group">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                  <Input
                    id="mobile"
                    type="tel"
                    inputMode="tel"
                    placeholder="84520 84924"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="pl-11 h-12 rounded-xl border-gray-200 bg-gray-50/50 text-sm font-medium
                      focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-500/10
                      transition-all duration-200 hover:border-gray-300"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-[13px] font-semibold text-gray-700">
                    Password
                  </Label>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-11 h-12 rounded-xl border-gray-200 bg-gray-50/50 text-sm
                      focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-500/10
                      transition-all duration-200 hover:border-gray-300"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-12 rounded-xl text-white font-bold text-sm
                  bg-gradient-to-r from-[#7047EB] to-[#3B82F6]
                  hover:from-[#5a3ad4] hover:to-[#2563eb]
                  shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/35
                  transition-all duration-200 active:scale-[0.98]"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    Sign In
                    <ArrowRight className="w-4 h-4" />
                  </span>
                )}
              </Button>
            </form>

            {/* Register */}
            <Link href="/register" className="block mt-6">
              <Button
                variant="outline"
                className="w-full h-12 rounded-xl text-sm font-semibold text-gray-600 border-gray-200 bg-white
                  hover:border-purple-300 hover:bg-purple-50/60 hover:text-purple-700
                  transition-all duration-200"
              >
                <Store className="w-4 h-4 mr-2" />
                Naya business? Yahan register karein
              </Button>
            </Link>
          </div>

          {/* Demo accounts */}
          <div className="mt-5 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <p className="text-[11px] font-bold text-gray-400 mb-3 uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              Quick demo — tap to fill
            </p>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.label}
                  type="button"
                  onClick={() => fillDemo(acc)}
                  className="w-full flex items-center justify-between gap-2 p-3 rounded-xl border border-gray-100 bg-gray-50/60
                    hover:border-purple-200 hover:bg-purple-50/60 transition-all duration-150 text-left group"
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`w-2 h-2 rounded-full ${acc.dot}`} />
                    <div>
                      <p className="text-xs font-bold text-gray-800">{acc.label}</p>
                      <p className="text-[11px] text-gray-500 font-mono">
                        {acc.mobile} · {acc.password}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-purple-500 transition-transform group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
