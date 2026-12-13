"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  Store,
  Percent,
  Ticket,
  Gift,
  Settings as SettingsIcon,
  Save,
  Sparkles,
  IndianRupee,
  Phone,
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

export default function SettingsPage() {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Points Settings
  const [pointsEnabled, setPointsEnabled] = useState(true);
  const [pointsPerRupee, setPointsPerRupee] = useState(1);
  const [minAmount, setMinAmount] = useState(0);

  // Scratch Settings
  const [scratchEnabled, setScratchEnabled] = useState(true);
  const [minBillForScratch, setMinBillForScratch] = useState(100);

  // Shop Settings
  const [shopName, setShopName] = useState("AtoZ Mobile Repairing Center");
  const [shopAddress, setShopAddress] = useState("");
  const [shopPhone, setShopPhone] = useState("");

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await apiFetch("/api/config/points").catch(() => null);
      if (data) {
        setPointsEnabled(!!data.is_enabled);
        setPointsPerRupee(data.points_per_rupee || 1);
        setMinAmount(data.min_amount_for_points || 0);
      }
    } catch {}
  };

  const savePointsSettings = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await apiFetch("/api/config/points", {
        method: "POST",
        body: JSON.stringify({
          points_per_rupee: pointsPerRupee,
          min_amount_for_points: minAmount,
          rounding_rule: "floor",
          is_enabled: pointsEnabled ? 1 : 0,
        }),
      });
      setMessage({ type: "success", text: "Points settings saved successfully!" });
      setTimeout(() => setMessage(null), 3000);
    } catch (e: any) {
      setMessage({ type: "error", text: e.message });
    } finally {
      setSaving(false);
    }
  };

  const saveScratchSettings = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await apiFetch("/api/config/points", {
        method: "POST",
        body: JSON.stringify({
          min_bill_for_scratch: minBillForScratch,
          scratch_enabled: scratchEnabled ? 1 : 0,
        }),
      });
      setMessage({ type: "success", text: "Scratch card settings saved!" });
      setTimeout(() => setMessage(null), 3000);
    } catch (e: any) {
      setMessage({ type: "error", text: e.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-base text-gray-500 mt-1">Apne shop ki settings manage karein</p>
      </div>

      {/* Success/Error Message */}
      {message && (
        <div
          className={`px-5 py-4 rounded-xl text-base font-medium animate-slide-up ${
            message.type === "success"
              ? "bg-[#E7F9F0] text-[#16B978] border border-green-200"
              : "bg-red-50 text-red-600 border border-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Points Settings */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F1EBFF] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#7047EB]" />
            </div>
            <CardTitle className="text-xl text-gray-900">Points Settings</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-base font-medium text-gray-900">Points Enable Karein</p>
              <p className="text-sm text-gray-500 mt-0.5">
                Customer ko repair par points milenge
              </p>
            </div>
            <Switch
              checked={pointsEnabled}
              onCheckedChange={setPointsEnabled}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-base">Har Rs. ke kitne Points?</Label>
            <div className="relative">
              <Percent className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <Input
                type="number"
                min="0"
                step="0.1"
                value={pointsPerRupee}
                onChange={(e) => setPointsPerRupee(parseFloat(e.target.value) || 0)}
                className="pl-12 py-3 text-base rounded-xl"
              />
            </div>
            <p className="text-sm text-gray-500">
              Har Rs. 10 ke kitne points denge (Jaise: 1 = Rs.10 = 1 point)
            </p>
          </div>

          <div className="space-y-2">
            <Label className="text-base">Minimum Amount for Points (Rs.)</Label>
            <div className="relative">
              <IndianRupee className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <Input
                type="number"
                min="0"
                value={minAmount}
                onChange={(e) => setMinAmount(parseFloat(e.target.value) || 0)}
                className="pl-12 py-3 text-base rounded-xl"
              />
            </div>
            <p className="text-sm text-gray-500">
              Isse kam amount pe points nahi denge
            </p>
          </div>

          <Button
            onClick={savePointsSettings}
            disabled={saving}
            className="bg-[#7047EB] hover:bg-[#5a3ad4] gap-2 py-3 px-6 rounded-xl"
          >
            <Save className="w-4 h-4" />
            {saving ? "Save ho raha hai..." : "Points Settings Save Karein"}
          </Button>
        </CardContent>
      </Card>

      {/* Scratch Card Settings */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF2E2] flex items-center justify-center">
              <Ticket className="w-5 h-5 text-[#FF9F43]" />
            </div>
            <CardTitle className="text-xl text-gray-900">Scratch Card Settings</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-base font-medium text-gray-900">Scratch Cards Enable</p>
              <p className="text-sm text-gray-500 mt-0.5">
                Customer ko bill par scratch card milega
              </p>
            </div>
            <Switch
              checked={scratchEnabled}
              onCheckedChange={setScratchEnabled}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-base">Minimum Bill for Scratch Card (Rs.)</Label>
            <div className="relative">
              <IndianRupee className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <Input
                type="number"
                min="0"
                value={minBillForScratch}
                onChange={(e) => setMinBillForScratch(parseFloat(e.target.value) || 0)}
                className="pl-12 py-3 text-base rounded-xl"
              />
            </div>
            <p className="text-sm text-gray-500">
              Isse kam bill pe scratch card nahi milega
            </p>
          </div>

          <Button
            onClick={saveScratchSettings}
            disabled={saving}
            className="bg-[#FF9F43] hover:bg-[#e08e32] gap-2 py-3 px-6 rounded-xl"
          >
            <Save className="w-4 h-4" />
            {saving ? "Save ho raha hai..." : "Scratch Settings Save Karein"}
          </Button>
        </CardContent>
      </Card>

      {/* Shop Info */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EAF3FF] flex items-center justify-center">
              <Store className="w-5 h-5 text-[#3B82F6]" />
            </div>
            <CardTitle className="text-xl text-gray-900">Shop Information</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label className="text-base">Shop Name</Label>
            <Input
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              className="py-3 text-base rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-base">Shop Address</Label>
            <textarea
              value={shopAddress}
              onChange={(e) => setShopAddress(e.target.value)}
              rows={2}
              className="w-full px-4 py-3 text-base rounded-xl border border-gray-200 focus:border-[#7047EB] focus:ring-2 focus:ring-[#F1EBFF] outline-none transition-all resize-none"
              placeholder="Apne shop ka address likhein..."
            />
          </div>
          <div className="space-y-2">
            <Label className="text-base">Shop Phone Number</Label>
            <div className="relative">
              <Phone className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <Input
                type="tel"
                value={shopPhone}
                onChange={(e) => setShopPhone(e.target.value)}
                className="pl-12 py-3 text-base rounded-xl"
                placeholder="Shop ka mobile number"
              />
            </div>
          </div>
          <Button
            className="bg-[#3B82F6] hover:bg-[#2563eb] gap-2 py-3 px-6 rounded-xl"
          >
            <Save className="w-4 h-4" />
            Shop Info Save Karein
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
