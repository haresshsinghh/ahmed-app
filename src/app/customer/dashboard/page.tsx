"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  User, Star, Ticket, Gift, ArrowRight, Phone, LogIn, Wallet,
  TrendingUp, Award, Clock, ChevronRight
} from "lucide-react";

function CustomerLookupInner() {
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [customer, setCustomer] = useState<any>(null);
  const [wallet, setWallet] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);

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
        setWallet(data.wallet);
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

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">QF</span>
            </div>
            <span className="font-bold text-gray-900">QuickFix Loyalty</span>
          </div>
          <Link href="/login" className="text-sm text-purple-600 font-medium">Admin Login</Link>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        {!customer ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Phone size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome!</h1>
            <p className="text-gray-500 mb-8">Enter your registered mobile number to check your loyalty points</p>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                placeholder="Enter mobile number"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-center text-lg font-medium tracking-wider focus:outline-none focus:ring-2 focus:ring-purple-500 mb-4"
              />
              <button
                onClick={handleLookup}
                disabled={loading || mobile.length < 10}
                className="w-full gradient-primary text-white py-3.5 rounded-xl font-semibold hover:opacity-90 transition disabled:opacity-50 shadow-lg"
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
                <div className="w-14 h-14 rounded-full gradient-primary flex items-center justify-center">
                  <User size={24} className="text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">{customer.name}</h2>
                  <p className="text-gray-500 text-sm">{customer.mobile}</p>
                </div>
              </div>
            </div>

            {/* Points Wallet */}
            <div className="gradient-primary rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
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

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3">
              <Link href={`/customer/dashboard?mobile=${customer.mobile}`} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-3 hover:shadow-md transition">
                <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                  <Star size={20} className="text-purple-600" />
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
