"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Switch,
} from "@/components/ui/switch";
import { Plus, Search, Trash2, Edit, Gift, Loader2, Package, Image as ImageIcon } from "lucide-react";

const SESSION_KEY = "admin_session";

function getSession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function apiFetch(path: string, options?: RequestInit) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ""}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
    throw new Error(err.error || `API error: ${res.status}`);
  }
  return res.json();
}

interface GiftItem {
  id: string;
  name: string;
  description: string;
  required_points: number;
  stock_quantity: number;
  is_active: number;
  image_url: string;
  created_at: string;
}

const GIFT_COLORS = [
  "from-purple-100 to-blue-100",
  "from-pink-100 to-purple-100",
  "from-orange-100 to-pink-100",
  "from-green-100 to-teal-100",
  "from-blue-100 to-cyan-100",
  "from-yellow-100 to-orange-100",
];

export default function GiftsPage() {
  const [gifts, setGifts] = useState<GiftItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // CRUD
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingGift, setEditingGift] = useState<GiftItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    required_points: "",
    stock_quantity: "",
    is_active: true,
  });

  const loadGifts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch("/api/gifts");
      setGifts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load gifts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGifts();
  }, [loadGifts]);

  const filteredGifts = useMemo(() => {
    if (!searchQuery) return gifts;
    const q = searchQuery.toLowerCase();
    return gifts.filter((g) => g.name.toLowerCase().includes(q));
  }, [gifts, searchQuery]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    try {
      const body = {
        name: formData.name,
        description: formData.description,
        required_points: parseInt(formData.required_points) || 0,
        stock_quantity: parseInt(formData.stock_quantity) || 0,
        is_active: formData.is_active ? 1 : 0,
      };

      if (editingGift) {
        await apiFetch(`/api/gifts?id=${editingGift.id}`, {
          method: "PUT",
          body: JSON.stringify(body),
        });
      } else {
        await apiFetch("/api/gifts", {
          method: "POST",
          body: JSON.stringify(body),
        });
      }

      setDialogOpen(false);
      setEditingGift(null);
      setFormData({ name: "", description: "", required_points: "", stock_quantity: "", is_active: true });
      loadGifts();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save gift");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await apiFetch(`/api/gifts?id=${deletingId}`, { method: "DELETE" });
      setDeletingId(null);
      loadGifts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  const openAdd = () => {
    setEditingGift(null);
    setFormData({ name: "", description: "", required_points: "", stock_quantity: "", is_active: true });
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (gift: GiftItem) => {
    setEditingGift(gift);
    setFormData({
      name: gift.name,
      description: gift.description || "",
      required_points: String(gift.required_points),
      stock_quantity: String(gift.stock_quantity),
      is_active: gift.is_active === 1,
    });
    setFormError(null);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Gifts & Rewards</h1>
          <p className="text-sm text-gray-500 mt-1">
            {gifts.filter((g) => g.is_active === 1).length} active gifts hain
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger>
            <Button onClick={openAdd} className="gap-2 bg-[#7047EB] hover:bg-[#5a3ad4] text-white rounded-xl">
              <Plus className="w-4 h-4" />
              Naya Gift Add Karein
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingGift ? "Edit Gift" : "Add New Gift"}</DialogTitle>
              <DialogDescription>
                Add a new gift to the loyalty redemption catalog.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="gName">Gift Name *</Label>
                <Input
                  id="gName"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gDesc">Description</Label>
                <Textarea
                  id="gDesc"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="gPoints">Required Points *</Label>
                  <Input
                    id="gPoints"
                    type="number"
                    min="0"
                    value={formData.required_points}
                    onChange={(e) =>
                      setFormData({ ...formData, required_points: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gStock">Stock Quantity</Label>
                  <Input
                    id="gStock"
                    type="number"
                    min="-1"
                    value={formData.stock_quantity}
                    onChange={(e) =>
                      setFormData({ ...formData, stock_quantity: e.target.value })
                    }
                  />
                  <p className="text-xs text-gray-500">Use -1 for unlimited</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="gActive">Active</Label>
                <Switch
                  id="gActive"
                  checked={formData.is_active}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, is_active: checked })
                  }
                />
              </div>
              {formError && <p className="text-sm text-red-600">{formError}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Saving..." : editingGift ? "Update" : "Add Gift"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Search gifts..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-64 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filteredGifts.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="py-16 text-center">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No gifts found</p>
            <Button
              variant="outline"
              onClick={openAdd}
              className="mt-4 gap-2"
            >
              <Plus className="w-4 h-4" />
              Add your first gift
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredGifts.map((gift, index) => {
            const colorIndex = index % GIFT_COLORS.length;
            const outOfStock = gift.stock_quantity === 0;
            const unlimited = gift.stock_quantity === -1;

            return (
              <Card
                key={gift.id}
                className={`border-0 shadow-sm hover:shadow-md transition-shadow ${
                  !gift.is_active ? "opacity-60" : ""
                }`}
              >
                <CardContent className="p-0">
                  {/* Image placeholder */}
                  <div
                    className={`h-36 bg-gradient-to-br ${GIFT_COLORS[colorIndex]} flex items-center justify-center`}
                  >
                    {gift.image_url ? (
                      <img
                        src={gift.image_url}
                        alt={gift.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Gift className="w-12 h-12 text-purple-300" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="font-semibold text-gray-900 line-clamp-1">{gift.name}</h3>
                      <p className="text-xs text-gray-500 line-clamp-2 mt-1">
                        {gift.description || "No description"}
                      </p>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-purple-600">
                          {gift.required_points} pts
                        </p>
                        <p className="text-xs text-gray-500">
                          {outOfStock
                            ? "Out of stock"
                            : unlimited
                            ? "Unlimited stock"
                            : `${gift.stock_quantity} left`}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        {gift.is_active ? (
                          <Badge className="bg-green-100 text-green-700 text-xs">Active</Badge>
                        ) : (
                          <Badge variant="secondary" className="text-xs">Inactive</Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-1 pt-1 border-t border-gray-100">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex-1 gap-1 text-xs h-8"
                        onClick={() => openEdit(gift)}
                      >
                        <Edit className="w-3 h-3" />
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1 text-xs h-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => setDeletingId(gift.id)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Delete Alert */}
      <AlertDialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Gift</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this gift. Customers will no longer be able to redeem it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
