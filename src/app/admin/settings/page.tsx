"use client";

import { useEffect, useState, useCallback } from "react";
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
  Palette,
  Image as ImageIcon,
  Trophy,
  MessageCircle,
  Users,
  Upload,
  X,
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

  // Customer Levels (loyalty tiers)
  const [silverMinSpend, setSilverMinSpend] = useState(5000);
  const [goldMinSpend, setGoldMinSpend] = useState(20000);
  const [silverBonus, setSilverBonus] = useState(10);
  const [goldBonus, setGoldBonus] = useState(20);

  // Auto WhatsApp
  const [whatsappEnabled, setWhatsappEnabled] = useState(true);
  const [lowPointsThreshold, setLowPointsThreshold] = useState(50);

  // Referral program
  const [referralEnabled, setReferralEnabled] = useState(true);
  const [referralPoints, setReferralPoints] = useState(100);

  // ChatPilot (WhatsApp Business API)
  const [cpApiKey, setCpApiKey] = useState("");
  const [cpChannel, setCpChannel] = useState("");
  const [cpNumbers, setCpNumbers] = useState<any[]>([]);
  const [cpStatus, setCpStatus] = useState<"idle" | "loading" | "saving" | "testing">("idle");
  const [cpMsg, setCpMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [cpTestNumber, setCpTestNumber] = useState("");

  const loadChatPilot = useCallback(async () => {
    try {
      const d = await apiFetch("/api/shop/chatpilot");
      setCpNumbers(Array.isArray(d.numbers) ? d.numbers : []);
      setCpChannel(d.channelId || "");
      // API key sirf saved status dikhate hain — value UI mein mask karte hain
      if (d.configured && !cpApiKey) setCpApiKey("••••••••••••••••");
    } catch {
      /* not configured yet — fine */
    }
  }, [cpApiKey]);

  const saveChatPilot = async (doTest: boolean) => {
    setCpStatus(doTest ? "testing" : "saving");
    setCpMsg(null);
    try {
      const body: any = { channelId: cpChannel };
      // Masked value bheji hai toh purani key chhod do
      if (cpApiKey && cpApiKey !== "••••••••••••••••") body.apiKey = cpApiKey;
      if (doTest) {
        body.test = true;
        if (cpTestNumber) body.testNumber = cpTestNumber;
      }
      const res = await apiFetch("/api/shop/chatpilot", {
        method: "POST",
        body: JSON.stringify(body),
      });
      if (doTest && res.test) {
        setCpMsg(
          res.test.ok
            ? { type: "success", text: "Test message bhej diya! Customer ke phone par abhi check karo." }
            : { type: "error", text: `Test fail: ${res.test.error}` }
        );
      } else {
        setCpMsg({ type: "success", text: "ChatPilot saved! Ab WhatsApp messages aapke number se jaayenge." });
      }
      if (body.apiKey) loadChatPilot(); // number refresh
    } catch (e: any) {
      setCpMsg({ type: "error", text: e.message });
    } finally {
      setCpStatus("idle");
    }
  };

  // Shop Settings
  const [shopName, setShopName] = useState("");
  const [shopAddress, setShopAddress] = useState("");
  const [shopPhone, setShopPhone] = useState("");

  // Branding (shown on the customer-facing side)
  const [logoUrl, setLogoUrl] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#7047EB");
  const [secondaryColor, setSecondaryColor] = useState("#3B82F6");

  // Logo upload
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleLogoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Upload fail hua");
      }
      setLogoUrl(data.url);
      setMessage({ type: "success", text: "Logo upload ho gaya! Sidebar aur customer side par ab dikhega." });
      setTimeout(() => setMessage(null), 3000);
    } catch (err: any) {
      setUploadError(err.message || "Upload fail hua");
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    loadSettings();
    loadChatPilot();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadSettings = async () => {
    try {
      const data = await apiFetch("/api/config/points").catch(() => null);
      if (data) {
        setPointsEnabled(!!data.is_enabled);
        setPointsPerRupee(data.points_per_rupee || 1);
        setMinAmount(data.min_amount_for_points || 0);
        setSilverMinSpend(data.silver_min_spend ?? 5000);
        setGoldMinSpend(data.gold_min_spend ?? 20000);
        setSilverBonus(data.silver_bonus_percent ?? 10);
        setGoldBonus(data.gold_bonus_percent ?? 20);
        setWhatsappEnabled(data.whatsapp_enabled !== 0 && data.whatsapp_enabled !== false);
        setLowPointsThreshold(data.low_points_threshold ?? 50);
        setReferralEnabled(data.referral_enabled !== 0 && data.referral_enabled !== false);
        setReferralPoints(data.referral_points ?? 100);
      }
    } catch {}
    try {
      const shop = await apiFetch("/api/shop");
      if (shop) {
        setShopName(shop.name || "");
        setShopAddress(shop.address || "");
        setShopPhone(shop.phone || "");
        setLogoUrl(shop.logo_url || "");
        setPrimaryColor(shop.primary_color || "#7047EB");
        setSecondaryColor(shop.secondary_color || "#3B82F6");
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
          silver_min_spend: silverMinSpend,
          gold_min_spend: goldMinSpend,
          silver_bonus_percent: silverBonus,
          gold_bonus_percent: goldBonus,
          whatsapp_enabled: whatsappEnabled ? 1 : 0,
          low_points_threshold: lowPointsThreshold,
          referral_enabled: referralEnabled ? 1 : 0,
          referral_points: referralPoints,
        }),
      });
      setMessage({ type: "success", text: "Settings saved — points, customer levels, WhatsApp aur referral ab apply ho jayenge" });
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

  const saveShopInfo = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await apiFetch("/api/shop", {
        method: "POST",
        body: JSON.stringify({
          name: shopName,
          address: shopAddress,
          phone: shopPhone,
          logo_url: logoUrl,
          primary_color: primaryColor,
          secondary_color: secondaryColor,
        }),
      });
      setMessage({ type: "success", text: "Shop & brand settings saved! Customer side par ab aapka naam aur colors dikhenge." });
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
                Customer ko har transaction par points milenge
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
        </CardContent>
      </Card>

      {/* Customer Levels (Loyalty Tiers) */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <CardTitle className="text-xl text-gray-900">Customer Levels</CardTitle>
              <p className="text-sm text-gray-500">Zyada kharidai par extra points — customer ko next level ka target dikhta hai</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-gray-100 p-4 bg-gray-50/50">
              <p className="font-semibold text-sm mb-3">
                <span className="text-slate-600">Silver</span> — {silverBonus}% extra points
              </p>
              <div className="space-y-3">
                <div>
                  <Label className="text-sm text-gray-600">Total spend threshold (Rs.)</Label>
                  <Input type="number" min="0" value={silverMinSpend} onChange={(e) => setSilverMinSpend(parseFloat(e.target.value) || 0)} className="py-2 rounded-lg text-base" />
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Bonus %</Label>
                  <Input type="number" min="0" max="100" value={silverBonus} onChange={(e) => setSilverBonus(parseFloat(e.target.value) || 0)} className="py-2 rounded-lg text-base" />
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-gray-100 p-4 bg-yellow-50/50">
              <p className="font-semibold text-sm mb-3">
                <span className="text-yellow-700">Gold</span> — {goldBonus}% extra points
              </p>
              <div className="space-y-3">
                <div>
                  <Label className="text-sm text-gray-600">Total spend threshold (Rs.)</Label>
                  <Input type="number" min="0" value={goldMinSpend} onChange={(e) => setGoldMinSpend(parseFloat(e.target.value) || 0)} className="py-2 rounded-lg text-base" />
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Bonus %</Label>
                  <Input type="number" min="0" max="100" value={goldBonus} onChange={(e) => setGoldBonus(parseFloat(e.target.value) || 0)} className="py-2 rounded-lg text-base" />
                </div>
              </div>
            </div>
          </div>
          <p className="text-sm text-gray-500">
            Bronze = 0% base. Customer ka level uski <em>total lifetime spend</em> se banta hai — har nayi transaction par bonus points milte hain.
          </p>
        </CardContent>
      </Card>

      {/* Auto WhatsApp */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E7F9F0] flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-[#16B978]" />
            </div>
            <div>
              <CardTitle className="text-xl text-gray-900">Auto WhatsApp Notifications</CardTitle>
              <p className="text-sm text-gray-500">Har transaction par customer ko points update WhatsApp se pata chalta hai</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-base font-medium text-gray-900">Points-earned notification</p>
              <p className="text-sm text-gray-500 mt-0.5">Transaction complete hote hi automatic WhatsApp jata hai (abhi mock mode — abalika WhatsApp Business API se connect karna baad mein)</p>
            </div>
            <Switch checked={whatsappEnabled} onCheckedChange={setWhatsappEnabled} />
          </div>
          <div className="space-y-2 max-w-sm">
            <Label className="text-base">Low-points reminder threshold</Label>
            <Input type="number" min="0" value={lowPointsThreshold} onChange={(e) => setLowPointsThreshold(parseInt(e.target.value) || 0)} />
            <p className="text-sm text-gray-500">
              Jab customer ke saath isse kam points bache ho, WhatsApp mein ek nudge bheja jata hai
            </p>
          </div>
        </CardContent>
      </Card>

      {/* WhatsApp & ChatPilot */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E7F9F0] flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-[#16B978]" />
            </div>
            <div>
              <CardTitle className="text-xl text-gray-900">WhatsApp &amp; ChatPilot</CardTitle>
              <p className="text-sm text-gray-500">
                Apne WhatsApp Business number se hi customers tak pahuncho — ChatPilot ke through
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-600 space-y-1">
            <p className="font-medium text-gray-800">Kaise connect karein:</p>
            <ol className="list-decimal pl-5 space-y-1 text-gray-500">
              <li>ChatPilot (chatpilot.guppshup.in) mein aapka account + WhatsApp number connect karo</li>
              <li>Wahan Settings → API keys se ek nayi key banayein (<code>cp_live_…</code>)</li>
              <li>Usse niche paste karo, apna number chuno, save + test karo</li>
            </ol>
          </div>

          <div className="space-y-2">
            <Label className="text-base">ChatPilot API Key</Label>
            <Input
              value={cpApiKey}
              onChange={(e) => setCpApiKey(e.target.value)}
              placeholder="cp_live_…"
              className="font-mono"
            />
            <p className="text-xs text-gray-500">
              {cpApiKey && cpApiKey !== "••••••••••••••••" ? "Nayi key type ho rahi hai" : "Key yahan safe rehti hai, sirf aapko dikhti hai"}
            </p>
          </div>

          <div className="space-y-2">
            <Label className="text-base">WhatsApp Number</Label>
            {cpNumbers.length === 0 ? (
              <p className="text-sm text-gray-400">Pehle API key save karo, phir yahan numbers dikhenge</p>
            ) : (
              <div className="space-y-2">
                {cpNumbers.map((n: any) => (
                  <label
                    key={n.id}
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                      cpChannel === n.id
                        ? "border-purple-300 bg-purple-50/40"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="cpNumber"
                      checked={cpChannel === n.id}
                      onChange={() => setCpChannel(n.id)}
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {n.phone}
                        {n.name ? ` — ${n.name}` : ""}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">
                        status: {n.status}
                        {n.test ? " (test/mock)" : ""}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {cpMsg && (
            <div
              className={`px-4 py-3 rounded-xl text-sm ${
                cpMsg.type === "success"
                  ? "bg-[#E7F9F0] text-[#16B978] border border-green-200"
                  : "bg-red-50 text-red-600 border border-red-200"
              }`}
            >
              {cpMsg.text}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              onClick={() => saveChatPilot(false)}
              disabled={cpStatus !== "idle"}
              className="gap-2 py-3 px-5 rounded-xl bg-[#16B978] hover:bg-green-700"
            >
              {cpStatus === "saving" ? "Save ho raha hai..." : "Save karo"}
            </Button>
            <Button
              variant="outline"
              onClick={() => saveChatPilot(true)}
              disabled={cpStatus !== "idle" || !cpApiKey}
              className="gap-2 py-3 px-5 rounded-xl"
            >
              {cpStatus === "testing" ? "Test bhej rahe hain..." : "Test message bhejo"}
            </Button>
          </div>
          <div className="flex items-center gap-2 max-w-sm">
            <Input
              value={cpTestNumber}
              onChange={(e) => setCpTestNumber(e.target.value)}
              placeholder="Test number (optional, e.g. 98765 43210)"
            />
          </div>
        </CardContent>
      </Card>

      {/* Referral Program */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EAF3FF] flex items-center justify-center">
              <Users className="w-5 h-5 text-[#3B82F6]" />
            </div>
            <div>
              <CardTitle className="text-xl text-gray-900">Referral Program</CardTitle>
              <p className="text-sm text-gray-500">Customer dost ko invite kare, dono ko points</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-base font-medium text-gray-900">Referral enable karein</p>
              <p className="text-sm text-gray-500 mt-0.5">Customer ko "dost ko invite karein" ka option milega</p>
            </div>
            <Switch checked={referralEnabled} onCheckedChange={setReferralEnabled} />
          </div>
          <div className="space-y-2 max-w-sm">
            <Label className="text-base">Referral reward (points)</Label>
            <Input type="number" min="0" value={referralPoints} onChange={(e) => setReferralPoints(parseInt(e.target.value) || 0)} />
            <p className="text-sm text-gray-500">Referrer ko jab saara reward milta hai</p>
          </div>
        </CardContent>
      </Card>

      <Button
        onClick={savePointsSettings}
        disabled={saving}
        className="bg-[#7047EB] hover:bg-[#5a3ad4] gap-2 py-3 px-6 rounded-xl"
      >
        <Save className="w-4 h-4" />
        {saving ? "Save ho raha hai..." : "Saari Settings Save Karein"}
      </Button>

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

          {/* Branding — ye customer-facing side par dikhta hai */}
          <div className="pt-4 border-t border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <Palette className="w-4 h-4 text-[#7047EB]" />
              <p className="text-sm font-semibold text-gray-700">Customer-Facing Brand</p>
              <span className="text-xs text-gray-400">(ye aapke customers ko dikhega)</span>
            </div>

            <div className="space-y-3">
              <div className="space-y-2">
                <Label className="text-sm">Logo</Label>
                <div className="flex items-center gap-3">
                  {/* Live preview / placeholder */}
                  <div className="w-12 h-12 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center overflow-hidden shrink-0">
                    {logoUrl ? (
                      <img
                        src={logoUrl}
                        alt="Shop logo"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <ImageIcon className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                  {/* File upload */}
                  <label className="flex-1">
                    <input
                      type="file"
                      accept="image/png, image/jpeg, image/webp, image/gif"
                      className="hidden"
                      onChange={handleLogoFile}
                      disabled={uploading}
                    />
                    <span
                      className={`inline-flex w-full items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-medium cursor-pointer transition-colors ${
                        uploading
                          ? "bg-gray-100 text-gray-400 cursor-wait"
                          : "border-purple-300 text-purple-700 hover:bg-purple-50"
                      }`}
                    >
                      <Upload className="w-4 h-4" />
                      {uploading ? "Upload ho raha hai..." : "Logo upload karein (PNG/JPG)"}
                    </span>
                  </label>
                  {logoUrl && (
                    <button
                      onClick={() => setLogoUrl("")}
                      className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-colors"
                      title="Logo hataayein"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}
                <p className="text-[11px] text-gray-400">
                  Ya seedha URL paste karein —{" "}
                  <input
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    className="w-full mt-1 px-2 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs focus:border-purple-300 focus:bg-white outline-none"
                    placeholder="https://…/logo.png"
                  />
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-2.5">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-9 h-9 rounded-lg border-0 bg-transparent cursor-pointer"
                  />
                  <div>
                    <p className="text-xs font-medium text-gray-700">Primary Color</p>
                    <p className="text-[11px] text-gray-400 uppercase">{primaryColor}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-2.5">
                  <input
                    type="color"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="w-9 h-9 rounded-lg border-0 bg-transparent cursor-pointer"
                  />
                  <div>
                    <p className="text-xs font-medium text-gray-700">Secondary Color</p>
                    <p className="text-[11px] text-gray-400 uppercase">{secondaryColor}</p>
                  </div>
                </div>
              </div>
              {/* Live preview */}
              <div>
                <p className="text-xs font-medium text-gray-500 mb-2">Customer view preview</p>
                <div
                  className="rounded-xl p-4 text-white"
                  style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center font-bold text-sm">
                      {(shopName.trim().charAt(0) || "B").toUpperCase()}
                    </div>
                    <span className="font-bold text-sm">{shopName || "Aapka Business Naam"}</span>
                  </div>
                  <p className="text-[11px] opacity-80 mt-2">Powered by Guppshup Loyalty</p>
                </div>
              </div>
            </div>
          </div>

          <Button
            onClick={saveShopInfo}
            disabled={saving}
            className="bg-[#3B82F6] hover:bg-[#2563eb] gap-2 py-3 px-6 rounded-xl"
          >
            <Save className="w-4 h-4" />
            {saving ? "Save ho raha hai..." : "Shop & Brand Save Karein"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
