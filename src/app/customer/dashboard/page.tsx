"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  User, Star, Ticket, Gift, ArrowRight, Phone, LogIn, Wallet,
  TrendingUp, Award, Clock, ChevronRight, Store, Trophy, Share2, Copy, Check
} from "lucide-react";

type Shop = {
  name: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  phone: string;
  logo_url: string;
  address: string;
};

// Default Guppshup brand when a client hasn't set their colors yet
const FALLBACK_SHOP: Shop = {
  name: "Guppshup Loyalty",
  primary_color: "#7047EB",
  secondary_color: "#3B82F6",
  accent_color: "",
  phone: "",
  logo_url: "",
  address: "",
};

function brandGradient(shop: Shop) {
  const a = shop.primary_color || "#7047EB";
  const b = shop.secondary_color || "#3B82F6";
  return `linear-gradient(135deg, ${a} 0%, ${b} 100%)`;
}

function ShopMark({ shop, size = 32 }: { shop: Shop; size?: number }) {
  if (shop.logo_url) {
    return (
      <img
        src={shop.logo_url}
        alt={shop.name}
        style={{ width: size, height: size }}
        className="rounded-lg object-cover"
      />
    );
  }
  const initial = shop.name.trim().charAt(0).toUpperCase() || "G";
  return (
    <div
      className="rounded-lg flex items-center justify-center text-white font-bold"
      style={{
        width: size,
        height: size,
        background: brandGradient(shop),
        fontSize: size * 0.42,
      }}
    >
      {initial}
    </div>
  );
}

function CustomerLookupInner() {
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [customer, setCustomer] = useState<any>(null);
  const [shop, setShop] = useState<Shop>(FALLBACK_SHOP);
  const [wallet, setWallet] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [level, setLevel] = useState<any>(null);
  const [referral, setReferral] = useState<any>(null);
  const [copiedReferral, setCopiedReferral] = useState(false);

  const searchParams = useSearchParams();
  const isLookup = searchParams.get("lookup") === "true";

  const handleLookup = async () => {
    if (!mobile || mobile.length < 10) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/customer/lookup?mobile=${mobile}`);
      const data = await res.json();
      if (data.exists) {
        setCustomer(data.customer);
        if (data.shop) setShop(data.shop);
        setWallet(data.wallet);
        setLevel(data.level || null);
        setReferral(data.referral || null);
        const txnRes = await fetch(`/api/customer/wallet?customerId=${data.customer.id}`);
        const txnData = await txnRes.json();
        setHistory(txnData.transactions || []);
      } else {
        setError("Not registered. Please visit the shop to create your account.");
      }
    } catch {
      setError("Error. Please try again.");
    }
    setLoading(false);
  };

  const copyReferral = async () => {
    const text = `Aaja ${shop.name} ke saath loyalty points kama! Meri referral se sign-up karo: ${window.location.origin}/customer/dashboard?mobile=${customer?.mobile}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedReferral(true);
      setTimeout(() => setCopiedReferral(false), 2000);
    } catch {
      // ignore
    }
  };

  const grad = brandGradient(shop);
  const brand = shop.name;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <ShopMark shop={shop} size={32} />
            <span className="font-bold text-gray-900 truncate">{brand}</span>
          </div>
          <Link href="/login" className="text-sm font-medium shrink-0" style={{ color: shop.primary_color || "#7047EB" }}>
            Admin Login
          </Link>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        {!customer ? (
          <div className="text-center py-12">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg"
              style={{ background: grad }}
            >
              <Phone size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome!</h1>
            <p className="text-gray-500 mb-8">
              {brand} ke registered mobile number se apne loyalty points dekhein
            </p>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                placeholder="Enter mobile number"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-center text-lg font-medium tracking-wider focus:outline-none mb-4"
                onFocus={(e) => (e.target.style.boxShadow = `0 0 0 4px ${(shop.primary_color || "#7047EB")}20`)}
                onBlur={(e) => (e.target.style.boxShadow = "0")}
              />
              <button
                onClick={handleLookup}
                disabled={loading || mobile.length < 10}
                className="w-full text-white py-3.5 rounded-xl font-semibold disabled:opacity-50 shadow-lg transition hover:opacity-90"
                style={{ background: grad }}
              >
                {loading ? "Checking..." : "View My Points"}
              </button>
              {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Profile Card */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center gap-4">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center"
                  style={{ background: grad }}
                >
                  <User size={24} className="text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">{customer.name}</h2>
                  <p className="text-gray-500 text-sm">{customer.mobile}</p>
                </div>
              </div>
            </div>

            {/* Points Wallet */}
            <div
              className="rounded-2xl p-6 text-white shadow-lg relative overflow-hidden"
              style={{ background: grad }}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative">
                <div className="flex items-center gap-2 mb-2">
                  <Wallet size={18} className="text-white/80" />
                  <span className="text-white/80 text-sm">Available Points</span>
                </div>
                <p className="text-4xl font-bold mb-4">{wallet?.available_points || 0}</p>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-white/10 rounded-lg p-2">
                    <TrendingUp size={14} className="mx-auto mb-1 text-white/80" />
                    <p className="text-xs text-white/70">Earned</p>
                    <p className="font-bold text-sm">{wallet?.total_earned_points || 0}</p>
                  </div>
                  <div className="bg-white/10 rounded-lg p-2">
                    <Award size={14} className="mx-auto mb-1 text-white/80" />
                    <p className="text-xs text-white/70">Bonus</p>
                    <p className="font-bold text-sm">{wallet?.scratch_bonus_points || 0}</p>
                  </div>
                  <div className="bg-white/10 rounded-lg p-2">
                    <Gift size={14} className="mx-auto mb-1 text-white/80" />
                    <p className="text-xs text-white/70">Redeemed</p>
                    <p className="font-bold text-sm">{wallet?.redeemed_points || 0}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Loyalty Level */}
            {level && level.code !== "none" && (
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ background: `${shop.primary_color || "#7047EB"}18` }}
                  >
                    <Trophy size={22} style={{ color: shop.primary_color || "#7047EB" }} />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{level.label} Member</p>
                    <p className="text-xs text-gray-500">
                      {level.bonus_percent > 0 ? `+${level.bonus_percent}% extra points on every bill` : "Base level — Silver par badhiye"}
                    </p>
                  </div>
                </div>
                {level.next && (
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Next: {level.next.target} level</span>
                      <span>{Math.max(0, level.next.needMore).toLocaleString()} Rs. aur kharidai</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, Math.round((level.total_spent / (level.next.needMore + level.total_spent)) * 100))}%`,
                          background: grad,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Referral */}
            {referral?.enabled && (
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                    <Share2 size={20} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">Dost ko invite karein</p>
                    <p className="text-xs text-gray-500">Har referral par aapko {referral.points} points milenge</p>
                  </div>
                </div>
                <button
                  onClick={copyReferral}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
                >
                  {copiedReferral ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                  {copiedReferral ? "Link copied" : "Invite link copy karein"}
                </button>
              </div>
            )}

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3">
              <Link href={`/customer/dashboard?mobile=${customer.mobile}`} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-3 hover:shadow-md transition">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${shop.primary_color || "#7047EB"}18` }}>
                  <Star size={20} style={{ color: shop.primary_color || "#7047EB" }} />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">Dashboard</p>
                  <p className="text-gray-500 text-xs">Full view</p>
                </div>
              </Link>
              <Link href={`/customer/rewards?mobile=${customer.mobile}`} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-3 hover:shadow-md transition">
                <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                  <Gift size={20} className="text-orange-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">Rewards</p>
                  <p className="text-gray-500 text-xs">Redeem points</p>
                </div>
              </Link>
            </div>

            {/* Recent Activity */}
            {history.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Clock size={16} className="text-gray-400" />
                  Recent Activity
                </h3>
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-100">
                  {history.slice(0, 5).map((txn: any) => (
                    <div key={txn.id} className="flex items-center justify-between p-4">
                      <div>
                        <p className="text-sm font-medium text-gray-900 capitalize">{txn.transaction_type.replace("_", " ")}</p>
                        <p className="text-xs text-gray-500">{txn.notes || txn.reference_type}</p>
                      </div>
                      <span className={`font-bold text-sm ${txn.points > 0 ? "text-green-600" : "text-red-600"}`}>
                        {txn.points > 0 ? "+" : ""}{txn.points}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Footer brand */}
            <div className="text-center pt-2 pb-4">
              <p className="text-xs text-gray-400">
                {brand} · Powered by Guppshup Loyalty
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function CustomerLookupPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <CustomerLookupInner />
    </Suspense>
  );
}
