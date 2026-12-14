"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Phone,
  MapPin,
  Users,
  Pencil,
  Power,
  Loader2,
  CheckCircle,
  Copy,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

type Admin = {
  id: string;
  name: string;
  mobile: string;
  role: string;
  is_active: number;
};

type Shop = {
  id: string;
  name: string;
  address: string;
  phone: string;
  logo_url: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  is_active: number;
};

type ClientRow = {
  shop: Shop;
  admins: Admin[];
  points: {
    points_per_rupee: number;
    min_amount_for_points: number;
    is_enabled: number;
  } | null;
  customer_count: number;
};

type CreatedClient = {
  shop: { id: string; name: string };
  admin: { name: string; mobile: string; password: string };
};

export default function ClientsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const isSuperAdmin = session?.user?.role === "super_admin";

  const [clients, setClients] = useState<ClientRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Add-client dialog
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    shopName: "",
    address: "",
    phone: "",
    adminName: "",
    adminMobile: "",
    adminPassword: "",
    primary_color: "#7c3aed",
    secondary_color: "#3b82f6",
    points_per_rupee: 1,
    min_amount_for_points: 0,
  });
  const [adding, setAdding] = useState(false);
  const [created, setCreated] = useState<CreatedClient | null>(null);
  const [copied, setCopied] = useState(false);

  // Edit dialog
  const [editClient, setEditClient] = useState<ClientRow | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    address: "",
    phone: "",
    primary_color: "#7c3aed",
    secondary_color: "#3b82f6",
    points_per_rupee: 1,
    min_amount_for_points: 0,
    points_enabled: true,
  });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/clients");
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Load nahi ho paya");
      }
      const data = await res.json();
      setClients(data.clients || []);
    } catch (e: any) {
      setError(e.message || "Kuch gadbad ho gayi");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      router.replace("/login");
      return;
    }
    if (!isSuperAdmin) {
      router.replace("/admin/dashboard");
      return;
    }
    load();
  }, [status, isSuperAdmin, router, load]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  if (!isSuperAdmin) {
    return null;
  }

  const openEdit = (c: ClientRow) => {
    setEditForm({
      name: c.shop.name,
      address: c.shop.address || "",
      phone: c.shop.phone || "",
      primary_color: c.shop.primary_color || "#7c3aed",
      secondary_color: c.shop.secondary_color || "#3b82f6",
      points_per_rupee: c.points?.points_per_rupee ?? 1,
      min_amount_for_points: c.points?.min_amount_for_points ?? 0,
      points_enabled: (c.points?.is_enabled ?? 1) === 1,
    });
    setEditClient(c);
  };

  const submitCreate = async () => {
    setAdding(true);
    setError("");
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...addForm }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Client nahi ban paya");
      setCreated({
        shop: data.shop,
        admin: data.admin,
      });
      setAddForm({
        shopName: "",
        address: "",
        phone: "",
        adminName: "",
        adminMobile: "",
        adminPassword: "",
        primary_color: "#7c3aed",
        secondary_color: "#3b82f6",
        points_per_rupee: 1,
        min_amount_for_points: 0,
      });
      load();
    } catch (e: any) {
      setError(e.message || "Client nahi ban paya");
    } finally {
      setAdding(false);
    }
  };

  const submitEdit = async () => {
    if (!editClient) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/clients/${editClient.shop.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editForm }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Update nahi hua");
      setEditClient(null);
      load();
    } catch (e: any) {
      setError(e.message || "Update nahi hua");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (shop: Shop) => {
    try {
      await fetch(`/api/clients/${shop.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: shop.is_active === 1 ? 0 : 1 }),
      });
      load();
    } catch {
      // silent
    }
  };

  const copyCredentials = async () => {
    if (!created) return;
    const text = `Guppshup Loyalty Access
Business: ${created.shop.name}
Mobile: ${created.admin.mobile}
Password: ${created.admin.password}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const brandGradient = (shop: Shop) =>
    `linear-gradient(135deg, ${shop.primary_color || "#7c3aed"}, ${shop.secondary_color || "#3b82f6"})`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Client Businesses</h1>
          <p className="text-sm text-gray-500 mt-1">
            Naye client add karein aur unka brand, points policy aur status manage karein
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)} className="rounded-xl">
          <Plus className="w-4 h-4 mr-2" />
          Add Client
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-64 text-gray-400">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : clients.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-400">
            Abhi koi client nahi hai — "Add Client" se pehla business banayein
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5">
          {clients.map((c) => (
            <Card key={c.shop.id}>
              <CardHeader>
                <div className="flex items-start gap-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white text-lg font-bold flex-shrink-0"
                    style={{ background: brandGradient(c.shop) }}
                  >
                    {c.shop.logo_url ? (
                      <img
                        src={c.shop.logo_url}
                        alt=""
                        className="w-11 h-11 rounded-xl object-cover"
                      />
                    ) : (
                      c.shop.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CardTitle className="text-lg">{c.shop.name}</CardTitle>
                      <span
                        className={
                          c.shop.is_active === 1
                            ? "text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full"
                            : "text-[11px] font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full"
                        }
                      >
                        {c.shop.is_active === 1 ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <div className="mt-1.5 space-y-0.5 text-sm text-gray-500">
                      {c.shop.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5" /> {c.shop.phone}
                        </div>
                      )}
                      {c.shop.address && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5" /> {c.shop.address}
                        </div>
                      )}
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" /> {c.customer_count} customers
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="hidden sm:flex items-center gap-1.5">
                      <span
                        className="w-4 h-4 rounded-full border border-gray-200"
                        style={{ background: c.shop.primary_color || "#7c3aed" }}
                        title="Primary color"
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-gray-200"
                        style={{ background: c.shop.secondary_color || "#3b82f6" }}
                        title="Secondary color"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={c.shop.is_active === 1}
                        onCheckedChange={() => toggleActive(c.shop)}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEdit(c)}
                        className="rounded-lg"
                      >
                        <Pencil className="w-3.5 h-3.5 mr-1.5" /> Edit
                      </Button>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide mb-2">
                      Admin Users
                    </p>
                    {c.admins.length === 0 ? (
                      <p className="text-sm text-gray-500">Koi admin nahi</p>
                    ) : (
                      <ul className="space-y-1.5">
                        {c.admins.map((a) => (
                          <li key={a.id} className="text-sm flex items-center justify-between">
                            <span className="font-medium text-gray-800 truncate">{a.name}</span>
                            <span className="text-gray-500">
                              {a.mobile} {a.role === "super_admin" ? "· owner" : ""}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide mb-2">
                      Points Policy
                    </p>
                    {c.points ? (
                      <p className="text-sm text-gray-700">
                        <span className="font-semibold">{c.points.points_per_rupee} pt / ₹</span>
                        {" · "}min bill ₹{c.points.min_amount_for_points}
                        {" · "}
                        {c.points.is_enabled === 1 ? "enabled" : "disabled"}
                      </p>
                    ) : (
                      <p className="text-sm text-gray-500">Default: 1 pt / ₹</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Client dialog */}
      <Dialog
        open={addOpen}
        onOpenChange={(o) => {
          setAddOpen(o);
          if (o) setError("");
        }}
      >
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Naya Client Business</DialogTitle>
            <DialogDescription>
              Naye client ke liye business aur uska admin account banega
            </DialogDescription>
          </DialogHeader>

          {created ? (
            <div className="space-y-4 py-2">
              <div className="flex items-center gap-2 text-emerald-600">
                <CheckCircle className="w-5 h-5" />
                <span className="font-semibold">"{created.shop.name}" ban gaya</span>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 space-y-1.5 text-sm">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                  Client ko ye credentials share karein
                </p>
                <p>
                  <span className="text-gray-500">Business:</span>{" "}
                  <span className="font-semibold">{created.shop.name}</span>
                </p>
                <p>
                  <span className="text-gray-500">Login Mobile:</span>{" "}
                  <span className="font-mono font-semibold">{created.admin.mobile}</span>
                </p>
                <p>
                  <span className="text-gray-500">Password:</span>{" "}
                  <span className="font-mono font-semibold">{created.admin.password}</span>
                </p>
              </div>
              <div className="flex gap-2">
                <Button onClick={copyCredentials} variant="outline" className="rounded-lg">
                  {copied ? (
                    <CheckCircle className="w-4 h-4 mr-1.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-4 h-4 mr-1.5" />
                  )}
                  {copied ? "Copied" : "Copy Credentials"}
                </Button>
                <Button onClick={() => setCreated(null)} className="rounded-lg">
                  Ho gaya
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5 py-2">
              <div>
                <Label>Business Name *</Label>
                <Input
                  placeholder="e.g. Sharma Auto Care"
                  value={addForm.shopName}
                  onChange={(e) => setAddForm({ ...addForm, shopName: e.target.value })}
                />
              </div>
              <div>
                <Label>Address</Label>
                <Input
                  placeholder="Shop ka address"
                  value={addForm.address}
                  onChange={(e) => setAddForm({ ...addForm, address: e.target.value })}
                />
              </div>
              <div>
                <Label>Phone</Label>
                <Input
                  placeholder="Shop ka number"
                  value={addForm.phone}
                  onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                />
              </div>
              <div>
                <Label>Admin Name *</Label>
                <Input
                  placeholder="Client ke admin ka naam"
                  value={addForm.adminName}
                  onChange={(e) => setAddForm({ ...addForm, adminName: e.target.value })}
                />
              </div>
              <div>
                <Label>Admin Mobile *</Label>
                <Input
                  placeholder="Admin login ke liye mobile"
                  value={addForm.adminMobile}
                  onChange={(e) => setAddForm({ ...addForm, adminMobile: e.target.value })}
                />
              </div>
              <div>
                <Label>Admin Password *</Label>
                <Input
                  type="password"
                  placeholder="Login password"
                  value={addForm.adminPassword}
                  onChange={(e) => setAddForm({ ...addForm, adminPassword: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Points / ₹</Label>
                  <Input
                    type="number"
                    min={0}
                    step={0.1}
                    value={addForm.points_per_rupee}
                    onChange={(e) =>
                      setAddForm({ ...addForm, points_per_rupee: Number(e.target.value) || 0 })
                    }
                  />
                </div>
                <div>
                  <Label>Min bill (₹)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={addForm.min_amount_for_points}
                    onChange={(e) =>
                      setAddForm({ ...addForm, min_amount_for_points: Number(e.target.value) || 0 })
                    }
                  />
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={addForm.primary_color}
                    onChange={(e) => setAddForm({ ...addForm, primary_color: e.target.value })}
                    className="w-9 h-9 rounded-lg border border-gray-200 cursor-pointer"
                  />
                  <span className="text-sm text-gray-500">Primary</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={addForm.secondary_color}
                    onChange={(e) => setAddForm({ ...addForm, secondary_color: e.target.value })}
                    className="w-9 h-9 rounded-lg border border-gray-200 cursor-pointer"
                  />
                  <span className="text-sm text-gray-500">Secondary</span>
                </div>
                <div
                  className="w-12 h-12 rounded-xl"
                  style={{
                    background: `linear-gradient(135deg, ${addForm.primary_color}, ${addForm.secondary_color})`,
                  }}
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <Button onClick={submitCreate} disabled={adding} className="rounded-lg">
                  {adding ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> Banate hue…
                    </>
                  ) : (
                    <>
                      <Building2 className="w-4 h-4 mr-1.5" /> Client Banayein
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={!!editClient} onOpenChange={(o) => !o && setEditClient(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Client Update — {editClient?.shop.name}</DialogTitle>
            <DialogDescription>
              Branding ya points policy change karein — customer side turant naya look dekhega
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3.5 py-2">
            <div>
              <Label>Business Name</Label>
              <Input
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              />
            </div>
            <div>
              <Label>Address</Label>
              <Input
                value={editForm.address}
                onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              />
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={editForm.primary_color}
                  onChange={(e) => setEditForm({ ...editForm, primary_color: e.target.value })}
                  className="w-9 h-9 rounded-lg border border-gray-200 cursor-pointer"
                />
                <span className="text-sm text-gray-500">Primary</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={editForm.secondary_color}
                  onChange={(e) => setEditForm({ ...editForm, secondary_color: e.target.value })}
                  className="w-9 h-9 rounded-lg border border-gray-200 cursor-pointer"
                />
                <span className="text-sm text-gray-500">Secondary</span>
              </div>
              <div
                className="w-12 h-12 rounded-xl"
                style={{
                  background: `linear-gradient(135deg, ${editForm.primary_color}, ${editForm.secondary_color})`,
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Points / ₹</Label>
                <Input
                  type="number"
                  min={0}
                  step={0.1}
                  value={editForm.points_per_rupee}
                  onChange={(e) =>
                    setEditForm({ ...editForm, points_per_rupee: Number(e.target.value) || 0 })
                  }
                />
              </div>
              <div>
                <Label>Min bill (₹)</Label>
                <Input
                  type="number"
                  min={0}
                  value={editForm.min_amount_for_points}
                  onChange={(e) =>
                    setEditForm({ ...editForm, min_amount_for_points: Number(e.target.value) || 0 })
                  }
                />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Label>Points program enabled</Label>
              <Switch
                checked={editForm.points_enabled}
                onCheckedChange={(v) => setEditForm({ ...editForm, points_enabled: v })}
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button
                variant="outline"
                onClick={() => setEditClient(null)}
                className="rounded-lg"
              >
                Cancel
              </Button>
              <Button onClick={submitEdit} disabled={saving} className="rounded-lg">
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> Save…
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
