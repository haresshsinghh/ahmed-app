"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  CheckCircle,
  XCircle,
  Truck,
  Search,
  Gift,
  User,
  Phone,
  Calendar,
  GiftIcon,
  ClipboardList,
  Clock,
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

interface Redemption {
  id: string;
  customer_name: string;
  customer_mobile: string;
  gift_name: string;
  points_deducted: number;
  status: string;
  admin_notes: string;
  created_at: string;
}

export default function RedemptionsPage() {
  const [pendingRedemptions, setPendingRedemptions] = useState<Redemption[]>([]);
  const [allRedemptions, setAllRedemptions] = useState<Redemption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"pending" | "approved" | "delivered" | "rejected" | "all">("pending");

  const [actionOpen, setActionOpen] = useState(false);
  const [selected, setSelected] = useState<Redemption | null>(null);
  const [actionType, setActionType] = useState("");
  const [adminNotes, setAdminNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pendingData, allData] = await Promise.all([
        apiFetch("/api/redemptions?status=pending"),
        apiFetch("/api/redemptions"),
      ]);
      setPendingRedemptions(Array.isArray(pendingData) ? pendingData : []);
      setAllRedemptions(Array.isArray(allData) ? allData : []);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const getDisplayList = () => {
    if (filter === "all") return allRedemptions;
    return allRedemptions.filter((r) => r.status === filter);
  };

  const filtered = getDisplayList().filter((r) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      r.customer_name?.toLowerCase().includes(q) ||
      r.customer_mobile?.includes(q) ||
      r.gift_name?.toLowerCase().includes(q)
    );
  });

  const pendingCount = pendingRedemptions.length;

  const handleAction = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      await apiFetch(`/api/redemptions?id=${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: actionType, admin_notes: adminNotes }),
      });
      setActionOpen(false);
      setSelected(null);
      loadData();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const openAction = (r: Redemption, type: string) => {
    setSelected(r);
    setActionType(type);
    setAdminNotes(r.admin_notes || "");
    setActionOpen(true);
  };

  const getStatusStyle = (status: string) => {
    const s = status.toLowerCase();
    if (["approved", "delivered"].includes(s)) return "bg-green-100 text-green-700";
    if (s === "pending") return "bg-yellow-100 text-yellow-700";
    return "bg-red-100 text-red-700";
  };

  const getStatusLabel = (status: string) => {
    const s = status.toLowerCase();
    if (s === "approved") return "Approved";
    if (s === "delivered") return "Delivered";
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const tabs = [
    { key: "pending", label: "Pending", icon: Clock },
    { key: "approved", label: "Approved", icon: CheckCircle },
    { key: "delivered", label: "Delivered", icon: Truck },
    { key: "rejected", label: "Rejected", icon: XCircle },
    { key: "all", label: "All", icon: ClipboardList },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Gift Redemptions</h1>
        <p className="text-gray-500 mt-1">
          {pendingCount > 0
            ? `${pendingCount} gift requests waiting for approval`
            : "Manage customer gift requests"}
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1.5 w-5 h-5 text-gray-400" />
        <Input
          placeholder="Customer name ya mobile se search karein..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-12 py-3 text-base rounded-xl"
        />
      </div>

      {/* Filter Tabs - Big Simple Buttons */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = filter === tab.key;
          const count =
            tab.key === "pending"
              ? pendingCount
              : tab.key === "all"
                ? allRedemptions.length
                : allRedemptions.filter((r) => r.status === tab.key).length;

          return (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? "bg-purple-600 text-white shadow-md"
                  : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
              {count > 0 && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Redemption Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <ClipboardList className="w-16 h-16 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Koi request nahi hai</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((r) => (
            <div
              key={r.id}
              className={`bg-white rounded-2xl p-5 shadow-sm border ${
                r.status === "pending"
                  ? "border-yellow-200 ring-2 ring-yellow-100"
                  : "border-gray-100"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                    <User className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-lg">
                      {r.customer_name}
                    </h3>
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {r.customer_mobile}
                    </p>
                    <div className="flex items-center gap-1 text-sm text-gray-600 mt-2">
                      <GiftIcon className="w-4 h-4 text-gray-400" />
                      {r.gift_name}
                    </div>
                    <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(r.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-3">
                  <Badge className={`${getStatusStyle(r.status)} text-sm px-3 py-1`}>
                    {getStatusLabel(r.status)}
                  </Badge>
                  <p className="text-sm font-medium text-purple-600">
                    {r.points_deducted} Points Used
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                {r.status === "pending" && (
                  <>
                    <Button
                      onClick={() => openAction(r, "approved")}
                      className="flex-1 gap-2 bg-green-600 hover:bg-green-700 py-6 rounded-xl"
                    >
                      <CheckCircle className="w-5 h-5" />
                      Approve Karein
                    </Button>
                    <Button
                      onClick={() => openAction(r, "rejected")}
                      variant="outline"
                      className="flex-1 gap-2 text-red-600 border-red-200 hover:bg-red-50 py-6 rounded-xl"
                    >
                      <XCircle className="w-5 h-5" />
                      Reject Karein
                    </Button>
                  </>
                )}
                {r.status === "approved" && (
                  <Button
                    onClick={() => openAction(r, "delivered")}
                    className="flex-1 gap-2 bg-blue-600 hover:bg-blue-700 py-6 rounded-xl"
                  >
                    <Truck className="w-5 h-5" />
                    Gift Diya Hai
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Action Dialog */}
      <Dialog open={actionOpen} onOpenChange={setActionOpen}>
        <DialogContent className="rounded-2xl max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {actionType === "approved"
                ? "Gift Approve Karein?"
                : actionType === "rejected"
                  ? "Gift Reject Karein?"
                  : "Gift Delivered Mark Karein?"}
            </DialogTitle>
            <DialogDescription>
              {actionType === "approved"
                ? "Customer ko gift de sakte hain"
                : actionType === "rejected"
                  ? "Ye request reject ho jayegi"
                  : "Customer ko gift pahunch gayi hai"}
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-5 mt-4">
              <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Customer</span>
                  <span className="font-medium">{selected.customer_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Gift</span>
                  <span className="font-medium">{selected.gift_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Points Used</span>
                  <span className="font-medium text-purple-600">
                    {selected.points_deducted} pts
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-base">Notes (Optional)</Label>
                <Textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Koi notes likhein..."
                  rows={2}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={() => setActionOpen(false)}
                  className="flex-1 py-3"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAction}
                  disabled={submitting}
                  className={`flex-1 py-3 ${
                    actionType === "approved"
                      ? "bg-green-600 hover:bg-green-700"
                      : actionType === "rejected"
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {submitting
                    ? "Save ho raha hai..."
                    : actionType === "approved"
                      ? "Approve"
                      : actionType === "rejected"
                        ? "Reject"
                        : "Delivered"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
