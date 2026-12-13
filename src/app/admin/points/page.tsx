"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Plus,
  Search,
  TrendingUp,
  TrendingDown,
  History,
  Settings,
  Save,
  Star,
  User,
} from "lucide-react";

async function apiFetch(path: string, options?: RequestInit) {
  const res = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: `Error ${res.status}` }));
    throw new Error(err.error || "Kuch gadbad ho gayi");
  }
  return res.json();
}

interface Customer {
  id: string;
  name: string;
  mobile: string;
}

interface PointTransaction {
  id: string;
  points: number;
  transaction_type: string;
  notes: string;
  created_at: string;
  customer_name?: string;
  customer_mobile?: string;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function PointsPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<PointTransaction[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Manual points form
  const [customerQuery, setCustomerQuery] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [pointsType, setPointsType] = useState<"add" | "deduct">("add");
  const [pointsAmount, setPointsAmount] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [searchResults, setSearchResults] = useState<Customer[]>([]);

  // Config form
  const [pointsPerRupee, setPointsPerRupee] = useState(1);
  const [minAmount, setMinAmount] = useState(0);
  const [savingConfig, setSavingConfig] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [cData, pData, cfgData] = await Promise.all([
        apiFetch("/api/customers").catch(() => []),
        apiFetch("/api/points").catch(() => ({ transactions: [] })),
        apiFetch("/api/config/points").catch(() => null),
      ]);
      setCustomers(Array.isArray(cData) ? cData : []);
      setTransactions((pData as any)?.transactions || []);
      if (cfgData) {
        setPointsPerRupee(cfgData.points_per_rupee || 1);
        setMinAmount(cfgData.min_amount_for_points || 0);
        setConfig(cfgData);
      }
    } catch {}
    setLoading(false);
  };

  const searchCustomers = async (query: string) => {
    if (query.length < 2) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }
    try {
      const data = await apiFetch(`/api/customers?search=${encodeURIComponent(query)}`);
      setSearchResults(Array.isArray(data) ? data.slice(0, 8) : []);
      setShowResults(true);
    } catch {}
  };

  const handlePointsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !pointsAmount || !reason.trim()) return;
    setSubmitting(true);
    try {
      await apiFetch("/api/points", {
        method: "POST",
        body: JSON.stringify({
          customer_id: selectedCustomer.id,
          points: parseInt(pointsAmount),
          type: pointsType,
          reason: reason.trim(),
        }),
      });
      setSelectedCustomer(null);
      setCustomerQuery("");
      setPointsAmount("");
      setReason("");
      loadData();
      alert("Points update ho gaye!");
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const saveConfig = async () => {
    setSavingConfig(true);
    try {
      await apiFetch("/api/config/points", {
        method: "POST",
        body: JSON.stringify({
          points_per_rupee: pointsPerRupee,
          min_amount_for_points: minAmount,
          rounding_rule: "floor",
          is_enabled: 1,
        }),
      });
      alert("Settings saved!");
      loadData();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSavingConfig(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Points</h1>
        <p className="text-gray-500 mt-1">Customer points manage karein</p>
      </div>

      {/* Points Do ya Lein - Give or Take Points */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 border-l-4 border-l-[#7047EB]">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-[#F1EBFF] flex items-center justify-center">
            <Star className="w-4 h-4 text-[#7047EB]" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">Points Do ya Lein</h2>
        </div>
        <form onSubmit={handlePointsSubmit} className="space-y-5">
          {/* Customer Search */}
          <div className="space-y-2">
            <Label className="text-base">Customer *</Label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                value={customerQuery}
                onChange={(e) => {
                  setCustomerQuery(e.target.value);
                  searchCustomers(e.target.value);
                }}
                placeholder="Customer ka naam search karein..."
                className="pl-12 py-3 text-base rounded-xl"
              />
              {showResults && searchResults.length > 0 && (
                <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                  {searchResults.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSelectedCustomer(c);
                        setCustomerQuery(c.name);
                        setShowResults(false);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-gray-50 text-sm border-b last:border-b-0"
                    >
                      <p className="font-medium text-gray-900">{c.name}</p>
                      <p className="text-xs text-gray-500">{c.mobile}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
            {selectedCustomer && (
              <p className="text-sm text-[#7047EB]">
                Selected: <strong>{selectedCustomer.name}</strong> - {selectedCustomer.mobile}
              </p>
            )}
          </div>

          {/* Points Type + Amount */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-base">Kya karna hai?</Label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPointsType("add")}
                  className={`flex-1 py-3 rounded-xl text-base font-medium flex items-center justify-center gap-2 transition-all ${
                    pointsType === "add"
                      ? "bg-green-600 text-white shadow-md"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <TrendingUp className="w-5 h-5" />
                  Dein
                </button>
                <button
                  type="button"
                  onClick={() => setPointsType("deduct")}
                  className={`flex-1 py-3 rounded-xl text-base font-medium flex items-center justify-center gap-2 transition-all ${
                    pointsType === "deduct"
                      ? "bg-red-600 text-white shadow-md"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <TrendingDown className="w-5 h-5" />
                  Lein
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-base">Kitne Points? *</Label>
              <Input
                type="number"
                min="1"
                value={pointsAmount}
                onChange={(e) => setPointsAmount(e.target.value)}
                required
                className="py-3 text-base rounded-xl"
                placeholder="0"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-base">Kya reason hai? *</Label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              rows={2}
              placeholder="Points dene ya lene ka reason likhein"
              className="text-base rounded-xl"
            />
          </div>

          <Button
            type="submit"
            disabled={submitting || !selectedCustomer || !pointsAmount || !reason.trim()}
            className={`w-full py-6 text-lg rounded-xl ${
              pointsType === "add"
                ? "bg-green-600 hover:bg-green-700"
                : "bg-red-600 hover:bg-red-700"
            }`}
          >
            {submitting
              ? "Save ho raha hai..."
              : pointsType === "add"
                ? `${pointsAmount || 0} Points Dein`
                : `${pointsAmount || 0} Points Lein`}
          </Button>
        </form>
      </div>

      {/* Points Settings */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 border-l-4 border-l-[#7047EB]">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-xl bg-[#F1EBFF] flex items-center justify-center">
            <Settings className="w-4 h-4 text-[#7047EB]" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">Points Settings</h2>
        </div>
        <div className="grid gap-5 max-w-xl">
          <div className="space-y-2">
            <Label className="text-base">Har Rs. ke kitne points? (1 point = Rs.1)</Label>
            <Input
              type="number"
              min="0"
              step="0.1"
              value={pointsPerRupee}
              onChange={(e) => setPointsPerRupee(parseFloat(e.target.value) || 0)}
              className="py-3 text-base rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-base">
              Minimum repair amount for points (Rs.)
            </Label>
            <Input
              type="number"
              min="0"
              value={minAmount}
              onChange={(e) => setMinAmount(parseFloat(e.target.value) || 0)}
              className="py-3 text-base rounded-xl"
            />
            <p className="text-sm text-gray-500">
              Agar repair ki keemat isse kam hai to points nahi denge
            </p>
          </div>
          <Button
            onClick={saveConfig}
            disabled={savingConfig}
            className="gap-2 bg-[#7047EB] hover:bg-[#7047EB]/90 py-3 w-fit text-base"
          >
            {savingConfig ? "Save ho raha hai..." : "Settings Save Karein"}
          </Button>
        </div>
      </div>

      {/* Points History */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-[#EAF3FF] flex items-center justify-center">
            <History className="w-4 h-4 text-blue-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">Points History</h2>
        </div>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <p className="text-gray-500 text-center py-12 text-base">Abhi koi transaction nahi</p>
        ) : (
          <ScrollArea className="max-h-[500px]">
            <div className="space-y-2">
              {transactions.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        t.transaction_type === "earned" || t.transaction_type === "scratch_bonus"
                          ? "bg-green-100"
                          : t.transaction_type === "adjusted"
                            ? "bg-blue-100"
                            : "bg-red-100"
                      }`}
                    >
                      {t.transaction_type === "adjusted" ? (
                        <User className="w-5 h-5 text-blue-600" />
                      ) : t.points > 0 ? (
                        <TrendingUp className="w-5 h-5 text-green-600" />
                      ) : (
                        <TrendingDown className="w-5 h-5 text-red-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{t.customer_name || "N/A"}</p>
                      <p className="text-sm text-gray-500">{t.notes || t.transaction_type}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-lg font-bold ${
                        t.points > 0 ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {t.points > 0 ? "+" : ""}
                      {t.points}
                    </p>
                    <p className="text-xs text-gray-400">{formatDate(t.created_at)}</p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}
