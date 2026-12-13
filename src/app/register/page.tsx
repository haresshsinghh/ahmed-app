"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Smartphone, Store, User, Mail, Lock, Phone, ArrowRight } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    shopName: "",
    address: "",
    phone: "",
    email: "",
    adminName: "",
    adminEmail: "",
    adminPassword: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed");
        return;
      }

      router.push("/login");
    } catch (error) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex antialiased">
      {/* Left Side - Registration Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8 overflow-y-auto"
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

        <div className="w-full max-w-[440px]">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-1.5" style={{ fontFamily: "var(--font-poppins)" }}>
              Create your shop 🚀
            </h2>
            <p className="text-gray-500 text-sm">
              Set up your mobile repair shop and start managing customers
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 text-sm p-3.5 rounded-xl flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-red-500">!</span>
                </div>
                {error}
              </div>
            )}

            {/* Shop Info Section */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-purple-100 flex items-center justify-center">
                  <Store className="w-3.5 h-3.5 text-purple-600" />
                </div>
                <span className="text-sm font-semibold text-gray-800">Shop Details</span>
              </div>

              <div className="space-y-2">
                <Label htmlFor="shopName" className="text-sm font-medium text-gray-700">
                  Shop Name <span className="text-red-400">*</span>
                </Label>
                <div className="relative group">
                  <Store className="absolute left-3.5 top-3 h-4.5 w-4.5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                  <Input
                    id="shopName"
                    name="shopName"
                    placeholder="Your shop name"
                    value={formData.shopName}
                    onChange={handleChange}
                    className="pl-11 h-12 rounded-xl border-gray-200 bg-white text-sm
                      focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10
                      transition-all duration-200 hover:border-gray-300"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm font-medium text-gray-700">
                    Shop Phone
                  </Label>
                  <div className="relative group">
                    <Phone className="absolute left-3.5 top-3 h-4.5 w-4.5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                    <Input
                      id="phone"
                      name="phone"
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={handleChange}
                      className="pl-11 h-12 rounded-xl border-gray-200 bg-white text-sm
                        focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10
                        transition-all duration-200 hover:border-gray-300"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                    Shop Email
                  </Label>
                  <div className="relative group">
                    <Mail className="absolute left-3.5 top-3 h-4.5 w-4.5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="shop@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      className="pl-11 h-12 rounded-xl border-gray-200 bg-white text-sm
                        focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10
                        transition-all duration-200 hover:border-gray-300"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address" className="text-sm font-medium text-gray-700">
                  Shop Address
                </Label>
                <Input
                  id="address"
                  name="address"
                  placeholder="Full shop address"
                  value={formData.address}
                  onChange={handleChange}
                  className="h-12 rounded-xl border-gray-200 bg-white text-sm
                    focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10
                    transition-all duration-200 hover:border-gray-300"
                />
              </div>
            </div>

            {/* Divider with text */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-[#F7F8FC] px-4 text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Admin Account
                </span>
              </div>
            </div>

            {/* Admin Section */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-purple-100 flex items-center justify-center">
                  <User className="w-3.5 h-3.5 text-purple-600" />
                </div>
                <span className="text-sm font-semibold text-gray-800">Your Details</span>
              </div>

              <div className="space-y-2">
                <Label htmlFor="adminName" className="text-sm font-medium text-gray-700">
                  Full Name <span className="text-red-400">*</span>
                </Label>
                <div className="relative group">
                  <User className="absolute left-3.5 top-3 h-4.5 w-4.5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                  <Input
                    id="adminName"
                    name="adminName"
                    placeholder="Your full name"
                    value={formData.adminName}
                    onChange={handleChange}
                    className="pl-11 h-12 rounded-xl border-gray-200 bg-white text-sm
                      focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10
                      transition-all duration-200 hover:border-gray-300"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="adminEmail" className="text-sm font-medium text-gray-700">
                  Email Address <span className="text-red-400">*</span>
                </Label>
                <div className="relative group">
                  <Mail className="absolute left-3.5 top-3 h-4.5 w-4.5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                  <Input
                    id="adminEmail"
                    name="adminEmail"
                    type="email"
                    placeholder="your@email.com"
                    value={formData.adminEmail}
                    onChange={handleChange}
                    className="pl-11 h-12 rounded-xl border-gray-200 bg-white text-sm
                      focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10
                      transition-all duration-200 hover:border-gray-300"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="adminPassword" className="text-sm font-medium text-gray-700">
                  Password <span className="text-red-400">*</span>
                </Label>
                <div className="relative group">
                  <Lock className="absolute left-3.5 top-3 h-4.5 w-4.5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                  <Input
                    id="adminPassword"
                    name="adminPassword"
                    type="password"
                    placeholder="Create a strong password"
                    value={formData.adminPassword}
                    onChange={handleChange}
                    className="pl-11 h-12 rounded-xl border-gray-200 bg-white text-sm
                      focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10
                      transition-all duration-200 hover:border-gray-300"
                    required
                    minLength={6}
                  />
                </div>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-12 rounded-xl text-white font-semibold text-sm
                bg-gradient-to-r from-purple-600 to-purple-700
                hover:from-purple-700 hover:to-purple-800
                shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/30
                transition-all duration-200 active:scale-[0.98] mt-2"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Creating Account...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Create Shop Account
                  <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </Button>
          </form>

          {/* Login Link */}
          <div className="mt-7 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link href="/login" className="text-purple-600 hover:text-purple-700 font-semibold transition-colors">
              Sign in
            </Link>
          </div>
        </div>
      </div>

      {/* Right Side - Branding Panel */}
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
                Join 500+<br />
                <span className="text-white/80">Repair Shops</span>
              </h2>
              <p className="text-white/60 text-base leading-relaxed max-w-sm">
                Create your shop account today and start building customer loyalty with smart points and rewards.
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { number: "500+", label: "Active Shops" },
                { number: "10K+", label: "Customers" },
                { number: "50K+", label: "Repairs Done" },
                { number: "4.9★", label: "User Rating" },
              ].map(({ number, label }) => (
                <div key={label} className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3.5 border border-white/10">
                  <p className="text-white font-bold text-lg">{number}</p>
                  <p className="text-white/50 text-xs">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-white/30 text-sm">
            &copy; 2026 AtoZ Mobile Repairing Center
          </p>
        </div>
      </div>
    </div>
  );
}
