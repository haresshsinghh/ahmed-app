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
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Search,
  Trash2,
  Edit,
  Ticket,
  CheckCircle,
  XCircle,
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

export default function ScratchPage() {
  const [rewards, setRewards] = useState<any[]>([]);
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [rewardDialog, setRewardDialog] = useState(false);
  const [editingReward, setEditingReward] = useState<any>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    reward_type: "points",
    reward_value: "",
    probability: 50,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [r, c] = await Promise.all([
        apiFetch("/api/scratch/rewards"),
        apiFetch("/api/scratch"),
      ]);
      setRewards(Array.isArray(r) ? r : []);
      setCards(Array.isArray(c) ? c : []);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRewardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingReward) {
        await apiFetch(`/api/scratch/rewards?id=${editingReward.id}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
      } else {
        await apiFetch("/api/scratch/rewards", {
          method: "POST",
          body: JSON.stringify(form),
        });
      }
      setRewardDialog(false);
      setEditingReward(null);
      setForm({ name: "", description: "", reward_type: "points", reward_value: "", probability: 50 });
      loadData();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await apiFetch(`/api/scratch/rewards?id=${deletingId}`, { method: "DELETE" });
      setDeletingId(null);
      loadData();
    } catch (e: any) {
      alert(e.message);
    }
  };
  const openAdd = () => {
    setEditingReward(null);
    setForm({ name: "", description: "", reward_type: "points", reward_value: "", probability: 50 });
    setRewardDialog(true);
  };

  const openEdit = (reward: any) => {
    setEditingReward(reward);
    setForm({
      name: reward.name,
      description: reward.description || "",
      reward_type: reward.reward_type,
      reward_value: reward.reward_value,
      probability: reward.probability,
    });
    setRewardDialog(true);
  };

  const filteredCards = search
    ? cards.filter((c) => c.customer_name?.toLowerCase().includes(search.toLowerCase()))
    : cards;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Scratch Cards</h1>
        <p className="text-gray-500 mt-1">Scratch card rewards aur history</p>
      </div>

      {/* Scratch Reward Configuration */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Reward Setup</h2>
          <Button onClick={openAdd} className="gap-2 bg-[#7047EB] hover:bg-[#5a3ad4] text-white rounded-xl">
            <Plus className="w-4 h-4" />
            Naya Reward
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {rewards.map((reward) => (
            <Card key={reward.id} className="border-0 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                      <Ticket className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{reward.name}</h3>
                      <p className="text-xs text-gray-500">{reward.description}</p>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-purple-600">
                      {reward.reward_type === "points"
                        ? `${reward.reward_value} Points`
                        : reward.reward_value}
                    </p>
                    <p className="text-xs text-gray-500">
                      {reward.probability}% chance
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-blue-600"
                      onClick={() => openEdit(reward)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-600"
                      onClick={() => setDeletingId(reward.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Scratch Cards */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Scratch Cards</h2>
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            placeholder="Customer name se search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 py-3 rounded-xl"
          />
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredCards.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
            <Ticket className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Abhi koi scratch card nahi bana</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredCards.map((card) => (
              <div
                key={card.id}
                className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      card.is_scratched ? "bg-green-100" : "bg-yellow-100"
                    }`}
                  >
                    {card.is_scratched ? (
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    ) : (
                      <Ticket className="w-6 h-6 text-yellow-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{card.customer_name}</p>
                    <p className="text-sm text-gray-500">
                      Code: <span className="font-mono">{card.unique_code}</span>
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge
                    className={
                      card.is_scratched
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }
                  >
                    {card.is_scratched ? "Scratched" : "Pending"}
                  </Badge>
                  {card.is_scratched && (
                    <p className="text-sm text-gray-600 mt-1">
                      {card.reward_type === "points"
                        ? `${card.reward_value} pts`
                        : card.reward_value}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reward Add/Edit Dialog */}
      <Dialog open={rewardDialog} onOpenChange={setRewardDialog}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {editingReward ? "Reward Edit Karein" : "Naya Reward Add Karein"}
            </DialogTitle>
            <DialogDescription>
              Scratch card mein milega woh reward set karein
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRewardSubmit} className="space-y-5 mt-4">
            <div className="space-y-2">
              <Label className="text-base">Reward Naam *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="py-3"
                placeholder="e.g., Bonus Points, Free Screen Guard"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-base">Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
                placeholder="Reward ke baare mein details"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-base">Reward Type</Label>
              <Select
                value={form.reward_type}
                onValueChange={(v) => v && setForm({ ...form, reward_type: v })}
              >
                <SelectTrigger className="py-3">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="points">Points</SelectItem>
                  <SelectItem value="gift_coupon">Gift Coupon</SelectItem>
                  <SelectItem value="none">No Reward</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-base">
                {form.reward_type === "points" ? "Points Value" : "Reward Value"}
              </Label>
              <Input
                value={form.reward_value}
                onChange={(e) => setForm({ ...form, reward_value: e.target.value })}
                required
                className="py-3"
                placeholder={form.reward_type === "points" ? "50" : "Free Screen Guard"}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-base">Probability (%)</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={form.probability}
                onChange={(e) =>
                  setForm({ ...form, probability: parseInt(e.target.value) || 0 })
                }
                className="py-3"
              />
              <p className="text-xs text-gray-500">
                Kitna % chance hai ye reward milega (0-100)
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setRewardDialog(false)}
                className="flex-1 py-3"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-[#7047EB] hover:bg-[#5a3ad4] py-3 rounded-xl"
              >
                {editingReward ? "Update" : "Add Reward"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={!!deletingId} onOpenChange={(open) => !open && setDeletingId(null)}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Reward Hataein?</DialogTitle>
            <DialogDescription>
              Ye reward permanently delete ho jayega.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setDeletingId(null)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button onClick={handleDelete} className="flex-1 bg-red-600 hover:bg-red-700">
              Hataein
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
