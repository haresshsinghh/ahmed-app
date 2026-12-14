"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Phone, Lock, Smartphone, Shield, Users, Wrench } from "lucide-react";

export default function LoginPage() {
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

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
    } catch (error) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex antialiased">
      {/* Left Side - Branding Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden"
        style={{
          background: "linear-gradient(160deg, #1a0a3e 0%, #2d1b69 30%, #7047EB 60%, #5B21E6 100%)"
        }}
      >
        {/* Layered gradient orbs for depth */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full"
            style={{
              background: "radial-gradient(circle, rgba(139,92,246,0.4) 0%, transparent 70%)",
              filter: "blur(60px)"
            }}
          />
          <div className="absolute top-1/2 -left-40 w-[400px] h-[400px] rounded-full"
            style={{
              background: "radial-gradient(circle, rgba(59,130,246,0.3) 0%, transparent 70%)",
              filter: "blur(50px)"
            }}
          />
          <div className="absolute -bottom-20 right-1/4 w-[350px] h-[350px] rounded-full"
            style={{
              background: "radial-gradient(circle, rgba(168,85,247,0.35) 0%, transparent 70%)",
              filter: "blur(60px)"
            }}
          />

          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
              backgroundSize: "40px 40px"
            }}
          />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div>
            {/* Logo */}
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                <Smartphone className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-white font-bold text-xl tracking-tight" style={{ fontFamily: "var(--font-poppins)" }}>
                  AtoZ
                </h1>
                <p className="text-white/60 text-xs font-medium -mt-0.5 tracking-wide uppercase">
                  Mobile Repairing Center
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div>
              <h2 className="text-white text-4xl font-bold leading-tight mb-4" style={{ fontFamily: "var(--font-poppins)" }}>
                Manage Your Shop<br />
                <span className="text-white/80">Like a Pro</span>
              </h2>
              <p className="text-white/60 text-base leading-relaxed max-w-sm">
                Track customers, manage loyalty points, send reminders, and grow your mobile repair business.
              </p>
            </div>

            {/* Feature cards */}
            <div className="space-y-3">
              {[
                { icon: Users, text: "Customer Management" },
                { icon: Shield, text: "Loyalty & Rewards" },
                { icon: Wrench, text: "Repair Tracking" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/10">
                  <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center">
                    <Icon className="w-4.5 h-4.5 text-white" />
                  </div>
                  <span className="text-white/90 text-sm font-medium">{text}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-white/30 text-sm">
            &copy; 2026 AtoZ Mobile Repairing Center
          </p>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8"
        style={{ background: "#F7F8FC" }}
      >
        {/* Mobile Logo */}
        <div className="lg:hidden flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-purple-700 flex items-center justify-center shadow-lg shadow-purple-200">
            <Smartphone className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-gray-900" style={{ fontFamily: "var(--font-poppins)" }}>AtoZ</h1>
            <p className="text-gray-400 text-xs font-medium -mt-0.5">Mobile Repairing Center</p>
          </div>
        </div>

        <div className="w-full max-w-[420px]">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-1.5" style={{ fontFamily: "var(--font-poppins)" }}>
              Welcome back 👋
            </h2>
            <p className="text-gray-500 text-sm">
              Sign in to your shop admin panel
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 text-sm p-3.5 rounded-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-red-500">!</span>
                </div>
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="mobile" className="text-sm font-medium text-gray-700">
                Mobile Number
              </Label>
              <div className="relative group">
                <Phone className="absolute left-3.5 top-3 h-4.5 w-4.5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                <Input
                  id="mobile"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="pl-11 h-12 rounded-xl border-gray-200 bg-white text-sm
                    focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10
                    transition-all duration-200 hover:border-gray-300"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                Password
              </Label>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-3 h-4.5 w-4.5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-11 h-12 rounded-xl border-gray-200 bg-white text-sm
                    focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10
                    transition-all duration-200 hover:border-gray-300"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-12 rounded-xl text-white font-semibold text-sm
                bg-gradient-to-r from-purple-600 to-purple-700
                hover:from-purple-700 hover:to-purple-800
                shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/30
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
                "Sign In"
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-7">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-[#F7F8FC] px-3 text-gray-400 font-medium">
                New to AtoZ Loyalty?
              </span>
            </div>
          </div>

          {/* Register CTA */}
          <Link href="/register" className="block">
            <Button
              variant="outline"
              className="w-full h-12 rounded-xl text-sm font-semibold text-gray-700 border-gray-200
                hover:border-purple-300 hover:bg-purple-50/50 hover:text-purple-700
                transition-all duration-200"
            >
              <Smartphone className="w-4 h-4 mr-2" />
              Register Your Shop
            </Button>
          </Link>

          {/* Demo box */}
          <div className="mt-8 p-4 bg-gray-50/80 rounded-xl border border-gray-100">
            <p className="text-xs font-semibold text-gray-500 mb-2.5 uppercase tracking-wider">Quick Demo</p>
            <div className="space-y-1.5 text-xs text-gray-500">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                <span>Super Admin — <span className="font-mono text-gray-600">+91 9876543210</span> / <span className="font-mono text-gray-600">admin123</span></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                <span>Shop Admin — <span className="font-mono text-gray-600">+91 9876543211</span> / <span className="font-mono text-gray-600">shop123</span></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
