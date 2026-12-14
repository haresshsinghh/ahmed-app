"use client";

import { Suspense, useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Gift, Star, CheckCircle, ArrowRight, Store } from "lucide-react";

type Shop = {
  name: string;
  primary_color: string;
  secondary_color: string;
  logo_url: string;
};

const FALLBACK_SHOP: Shop = {
  name: "Guppshup Loyalty",
  primary_color: "#7047EB",
  secondary_color: "#3B82F6",
  logo_url: "",
};

function brandGradient(shop: Shop) {
  const a = shop.primary_color || "#7047EB";
  const b = shop.secondary_color || "#3B82F6";
  return `linear-gradient(135deg, ${a} 0%, ${b} 100%)`;
}

function RewardsInner() {
  const [gifts, setGifts] = useState<any[]>([]);
  const [customer, setCustomer] = useState<any>(null);
  const [shop, setShop] = useState<Shop>(FALLBACK_SHOP);
  const [wallet, setWallet] = useState<any>(null);
  const [redeemLoading, setRedeemLoading] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null);

  const searchParams = useSearchParams();
  const mobile = searchParams.get("mobile");

  const grad = brandGradient(shop);
  const brand = shop.name;

  const loadData = useCallback(async () => {
    if (!mobile) return;
    const res = await fetch(`/api/customer/lookup?mobile=${mobile}`);
    const data = await res.json();
    if (data.exists) {
      setCustomer(data.customer);
      if (data.shop) setShop({ ...data.shop, name: data.shop.name || FALLBACK_SHOP.name });
      setWallet(data.wallet);
      const giftsRes = await fetch("/api/gifts");
      const giftsData = await giftsRes.json();
      setGifts(giftsData.filter((g: any) => g.is_active && g.stock_quantity !== 0));
    }
  }, [mobile]);

  useEffect(() => {
    if (mobile) loadData();
  }, [mobile, loadData]);

  const handleRedeem = async (giftId: string) => {
    if (!customer || !wallet) return;
    setRedeemLoading(giftId);
    setMessage(null);
    try {
      const res = await fetch("/api/customer/redemptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile: customer.mobile, giftId }),
      });
      const data = await res.json();
      if (data.success || data.id) {
        setMessage({ type: "success", text: "Redemption request submitted! Please show this to the shop owner." });
        loadData();
      } else {
        setMessage({ type: "error", text: data.error || "Failed to redeem" });
      }
    } catch {
      setMessage({ type: "error", text: "Failed to redeem" });
    }
    setRedeemLoading(null);
  };

  const shopMark = shop.logo_url ? (
    <img src={shop.logo_url} alt={brand} style={{ width: 32, height: 32 }} className="rounded-lg object-cover" />
  ) : (
    <div
      className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
      style={{ background: grad }}
    >
      {brand.trim().charAt(0).toUpperCase() || "G"}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            {shopMark}
            <span className="font-bold text-gray-900 truncate">{brand}</span>
          </div>
          <Link href={`/customer/dashboard?mobile=${mobile}`} className="text-sm font-medium flex items-center gap-1 shrink-0" style={{ color: shop.primary_color || "#7047EB" }}>
            <ArrowRight size={14} className="rotate-180" /> Back
          </Link>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        {/* Points Banner */}
        {wallet && (
          <div className="rounded-2xl p-5 text-white shadow-lg mb-6" style={{ background: grad }}>
            <p className="text-white/80 text-sm mb-1">Your Points Balance</p>
            <p className="text-3xl font-bold">{wallet.available_points || 0}</p>
            <p className="text-white/60 text-xs mt-1">Earned: {wallet.total_earned_points || 0} + Bonus: {wallet.scratch_bonus_points || 0}</p>
          </div>
        )}

        {message && (
          <div className={`p-3 rounded-xl text-sm mb-4 ${message.type === "success" ? "bg-green-50 text-green-700 border border-green-100" : "bg-red-50 text-red-600 border border-red-100"}`}>
            {message.type === "success" && <CheckCircle size={16} className="inline mr-1" />}
            {message.text}
          </div>
        )}

        <div className="grid gap-4">
          {gifts.map((gift) => {
            const canRedeem = wallet && (wallet.available_points || 0) >= gift.required_points;
            const outOfStock = gift.stock_quantity === 0;

            return (
              <div key={gift.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-4">
                <div
                  className="w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: grad }}
                >
                  <Gift size={28} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{gift.name}</h3>
                  <p className="text-xs text-gray-500 line-clamp-1">{gift.description}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Star size={14} className="text-orange-400 fill-orange-400" />
                    <span className="text-sm font-bold" style={{ color: shop.primary_color || "#7047EB" }}>{gift.required_points} points</span>
                  </div>
                  {!canRedeem && !outOfStock && (
                    <p className="text-xs text-red-500 mt-1">Need {gift.required_points - (wallet?.available_points || 0)} more points</p>
                  )}
                </div>
                <button
                  onClick={() => handleRedeem(gift.id)}
                  disabled={!canRedeem || outOfStock || redeemLoading === gift.id}
                  className={`px-4 py-2 rounded-xl text-sm font-medium text-white flex-shrink-0 ${canRedeem && !outOfStock ? "" : "bg-gray-100 !text-gray-400 cursor-not-allowed"}`}
                  style={canRedeem && !outOfStock ? { background: grad } : undefined}
                >
                  {redeemLoading === gift.id ? "..." : outOfStock ? "Out" : canRedeem ? "Redeem" : `${gift.required_points} pts`}
                </button>
              </div>
            );
          })}
        </div>

        {gifts.length === 0 && (
          <div className="text-center py-12">
            <Gift size={48} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500">No rewards available right now</p>
          </div>
        )}

        <div className="text-center pt-4 pb-4">
          <p className="text-xs text-gray-400">{brand} · Powered by Guppshup Loyalty</p>
        </div>
      </main>
    </div>
  );
}

export default function CustomerRewardsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <RewardsInner />
    </Suspense>
  );
}
