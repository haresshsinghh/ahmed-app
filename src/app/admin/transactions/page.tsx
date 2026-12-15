"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  User,
  Phone,
  Smartphone,
  Wrench,
  IndianRupee,
  Loader2,
  CheckCircle,
  MessageCircle,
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

export default function NewTransactionPage() {
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [customerFound, setCustomerFound] = useState(false);
  const [customerInfo, setCustomerInfo] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<any>(null);
  const [sendingWhatsApp, setSendingWhatsApp] = useState(false);

  const [form, setForm] = useState({
    customerName: "",
    customerMobile: "",
    mobileBrand: "",
    mobileModel: "",
    repairDescription: "",
    repairCharges: "",
    discount: "",
    paymentMode: "cash",
  });

  const repairCharges = parseFloat(form.repairCharges) || 0;
  const discount = parseFloat(form.discount) || 0;
  const finalAmount = Math.max(0, repairCharges - discount);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field === "customerMobile" || field === "customerName") {
      setCustomerFound(false);
      setCustomerInfo(null);
    }
  };

  const findCustomer = useCallback(async () => {
    if (!form.customerMobile.trim()) {
      alert("Pehle mobile number daalein");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch(
        `/api/customers?search=${encodeURIComponent(form.customerMobile)}`
      );
      const found = data.find((c: any) =>
        c.mobile.replace(/\D/g, "").includes(form.customerMobile.replace(/\D/g, ""))
      );
      if (found) {
        setCustomerInfo(found);
        setCustomerFound(true);
        setForm((prev) => ({ ...prev, customerName: found.name }));
      } else {
        setCustomerFound(false);
        setCustomerInfo(null);
        setError("Naya customer banega");
      }
    } catch {
      setError("Search mein gadbad");
    } finally {
      setLoading(false);
    }
  }, [form.customerMobile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const data = await apiFetch("/api/transactions", {
        method: "POST",
        body: JSON.stringify({
          customer_mobile: form.customerMobile,
          customer_name: form.customerName,
          mobile_brand: form.mobileBrand,
          mobile_model: form.mobileModel,
          repair_description: form.repairDescription,
          repair_charges: repairCharges,
          discount,
          payment_mode: form.paymentMode,
        }),
      });

      setSuccess({
        invoiceNumber: data.transaction?.invoice_number,
        pointsEarned: data.points_earned || data.pointsEarned || 0,
        levelBonusPoints: data.levelBonusPoints || 0,
        transactionId: data.transaction?.id,
        customerName: form.customerName,
        customerMobile: form.customerMobile,
        finalAmount: data.transaction?.final_amount,
        whatsappAutoSent: data.whatsappAutoSent,
      });

      setForm({
        customerName: "",
        customerMobile: "",
        mobileBrand: "",
        mobileModel: "",
        repairDescription: "",
        repairCharges: "",
        discount: "",
        paymentMode: "cash",
      });
      setCustomerFound(false);
      setCustomerInfo(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transaction failed");
    } finally {
      setSubmitting(false);
    }
  };

  const sendWhatsApp = async () => {
    if (!success) return;
    setSendingWhatsApp(true);
    try {
      await apiFetch("/api/whatsapp", {
        method: "POST",
        body: JSON.stringify({
          customer_id: customerInfo?.id,
          message_type: "transaction_receipt",
          customer_name: success.customerName,
          transaction_details: {
            invoice_number: success.invoiceNumber,
            final_amount: success.finalAmount,
          },
        }),
      });
      alert("WhatsApp bhej diya hai!");
    } catch {
      alert("WhatsApp bhejne mein gadbad");
    } finally {
      setSendingWhatsApp(false);
    }
  };

  // Success Screen
  if (success) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Ho gaya!</h1>
          <p className="text-gray-500 mt-1">Naya transaction entry complete</p>
        </div>

        <Card className="border-0 shadow-sm mb-6">
          <CardContent className="p-6 space-y-3">
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-500">Invoice Number</span>
              <span className="font-mono font-bold text-purple-600 text-lg">
                {success.invoiceNumber}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-500">Customer</span>
              <span className="font-medium">{success.customerName}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-500">Amount</span>
              <span className="font-bold text-lg">Rs.{success.finalAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-500">Points Mile</span>
              <span className="font-bold text-green-600 text-lg">
                {success.pointsEarned} pts{success.levelBonusPoints > 0 ? ` (+${success.levelBonusPoints} level bonus)` : ""}
              </span>
            </div>
            {success.whatsappAutoSent && (
              <div className="bg-green-50 rounded-lg p-3 flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-700">
                  Customer ko points update auto-WhatsApp mein bheja gaya
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3">
          <Button
            onClick={sendWhatsApp}
            disabled={sendingWhatsApp}
            className="gap-2 bg-green-600 hover:bg-green-700 py-6 text-lg rounded-xl"
          >
            <MessageCircle className="w-5 h-5" />
            WhatsApp par Bhejein
          </Button>
          <Button
            onClick={() => setSuccess(null)}
            variant="outline"
            className="py-6 text-lg rounded-xl"
          >
            Naya Transaction
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Naya Transaction</h1>
        <p className="text-gray-500 mt-1">Customer ka sale ya service entry karein</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Customer Section */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl flex items-center gap-2">
              <User className="w-5 h-5 text-purple-600" />
              Customer Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label className="text-base">Mobile Number *</Label>
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Phone className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                  <Input
                    value={form.customerMobile}
                    onChange={(e) => handleChange("customerMobile", e.target.value)}
                    required
                    className="pl-12 py-3 text-base"
                    placeholder="10 digit mobile number"
                  />
                </div>
                <Button
                  type="button"
                  onClick={findCustomer}
                  disabled={loading}
                  variant="outline"
                  className="py-3 px-5"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    "Dhoondo"
                  )}
                </Button>
              </div>
            </div>

            {customerFound && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-3 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-green-700">
                  Customer mil gaya: <strong>{customerInfo?.name}</strong>
                </span>
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-base">Naam *</Label>
              <div className="relative">
                <User className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                <Input
                  value={form.customerName}
                  onChange={(e) => handleChange("customerName", e.target.value)}
                  required
                  className="pl-12 py-3 text-base"
                  placeholder="Customer ka naam"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Product Details Section */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-blue-600" />
              Product / Item Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-base">Product / Brand</Label>
                <Input
                  value={form.mobileBrand}
                  onChange={(e) => handleChange("mobileBrand", e.target.value)}
                  className="py-3"
                  placeholder="Product ya brand ka naam..."
                />
              </div>
              <div className="space-y-2">
                <Label className="text-base">Model / Variant</Label>
                <Input
                  value={form.mobileModel}
                  onChange={(e) => handleChange("mobileModel", e.target.value)}
                  className="py-3"
                  placeholder="Model ya variant..."
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order Details Section */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl flex items-center gap-2">
              <Wrench className="w-5 h-5 text-orange-600" />
              Order / Service Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label className="text-base">Kya kiya gaya?</Label>
              <Textarea
                value={form.repairDescription}
                onChange={(e) => handleChange("repairDescription", e.target.value)}
                rows={2}
                placeholder="Product/service ka brief description..."
                className="text-base"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-base">Charge (Rs.) *</Label>
                <div className="relative">
                  <IndianRupee className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                  <Input
                    type="number"
                    min="0"
                    value={form.repairCharges}
                    onChange={(e) => handleChange("repairCharges", e.target.value)}
                    required
                    className="pl-12 py-3 text-base"
                    placeholder="0"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-base">Discount (Rs.)</Label>
                <div className="relative">
                  <IndianRupee className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                  <Input
                    type="number"
                    min="0"
                    value={form.discount}
                    onChange={(e) => handleChange("discount", e.target.value)}
                    className="pl-12 py-3 text-base"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment + Summary */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl">Payment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label className="text-base">Payment Mode</Label>
              <div className="flex gap-2">
                {["cash", "upi", "card"].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, paymentMode: mode }))}
                    className={`flex-1 py-3 rounded-xl text-base font-medium capitalize transition-all ${
                      form.paymentMode === mode
                        ? "bg-purple-600 text-white shadow-md"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {mode === "cash" ? "Cash" : mode === "upi" ? "UPI" : "Card"}
                  </button>
                ))}
              </div>
            </div>

            {/* Final Amount */}
            <div className="bg-gray-50 rounded-2xl p-5">
              <div className="flex justify-between items-center">
                <span className="text-gray-500 text-lg">Final Amount</span>
                <span className="text-3xl font-bold text-purple-600">
                  Rs.{finalAmount.toLocaleString()}
                </span>
              </div>
              {finalAmount >= 100 && (
                <p className="text-green-600 text-sm mt-2 font-medium">
                  Customer ko {finalAmount} points milenge!
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-center">
            {error}
          </div>
        )}

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={submitting || !form.customerName || !form.customerMobile || !repairCharges}
          className="w-full py-6 text-lg rounded-xl bg-[#7047EB] hover:bg-[#5a3ad4] gap-2"
        >
          {submitting ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <CheckCircle className="w-5 h-5" />
          )}
          {submitting ? "Save ho raha hai..." : "Transaction Complete Karein"}
        </Button>
      </form>
    </div>
  );
}
