"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Plus,
  Search,
  Phone,
  Footprints,
  Star,
  Trash2,
  Pencil,
  ChevronRight,
  IndianRupee,
  User,
  Users,
  Building2,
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

export default function CustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [customerDetails, setCustomerDetails] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({ name: "", mobile: "" });

  const { data: session } = useSession();

  const loadCustomers = useCallback(async (query?: string) => {
    setLoading(true);
    try {
      const path = query
        ? `/api/customers?search=${encodeURIComponent(query)}`
        : "/api/customers";
      const data = await apiFetch(path);
      setCustomers(data);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Super admin ke liye data load karne ki zaroorat nahi
    if (session?.user?.role === "super_admin") return;
    const timer = setTimeout(() => {
      loadCustomers(search || undefined);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, loadCustomers, session]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingCustomer) {
        await apiFetch(`/api/customers/${editingCustomer.mobile}`, {
          method: "PUT",
          body: JSON.stringify(formData),
        });
      } else {
        await apiFetch("/api/customers", {
          method: "POST",
          body: JSON.stringify(formData),
        });
      }
      setDialogOpen(false);
      setFormData({ name: "", mobile: "" });
      setEditingCustomer(null);
      loadCustomers(search || undefined);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await apiFetch(`/api/customers/${deletingId}`, { method: "DELETE" });
      setDeleteOpen(false);
      setDeletingId(null);
      setDetailOpen(false);
      loadCustomers(search || undefined);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const openAdd = () => {
    setEditingCustomer(null);
    setFormData({ name: "", mobile: "" });
    setDialogOpen(true);
  };

  const openDetail = async (customer: any) => {
    setSelectedCustomer(customer);
    setDetailOpen(true);
    try {
      const [txData, walletData] = await Promise.all([
        apiFetch(`/api/transactions?customer_id=${customer.id}`).catch(() => []),
        apiFetch(`/api/points?customer_id=${customer.id}`).catch(() => null),
      ]);
      setCustomerDetails({
        transactions: txData,
        wallet: walletData,
      });
    } catch {
      setCustomerDetails({ transactions: [], wallet: null });
    }
  };

  // Ye page sirf client (shop admin) ke liye hai — customer ko usi client
  // business mein maintain kiya jata hai. Super admin ke liye Clients panel
  // se kaam chalta hai; direct URL se aane par ye notice dikhega.
  if (session?.user?.role === "super_admin") {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-500 text-base mt-1">
            Yahan apne sabhi customers ki details dekhein
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center">
          <div className="w-16 h-16 bg-[#F1EBFF] rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-[#7047EB]" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">
            Customers client ke business mein maintain hote hain
          </h3>
          <p className="text-sm text-gray-500 mt-2 max-w-md mx-auto">
            Aap Guppshup platform owner hain — customer data hamesha us client
            business ke admin ke paas hota hai. Kisi bhi client business ko
            manage karne ke liye Clients panel use karein.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/admin/clients"
              className="inline-flex items-center gap-2 rounded-xl bg-[#7047EB] text-white font-semibold px-5 py-2.5 shadow-sm hover:bg-[#5B21E6] transition-colors"
            >
              <Building2 className="w-4 h-4" /> Clients Panel kholiye
            </Link>
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 text-gray-700 font-semibold px-5 py-2.5 hover:bg-gray-50 transition-colors"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-500 text-base mt-1">
            Yahan apne sabhi customers ki details dekhein
          </p>
        </div>
        <Button
          onClick={openAdd}
          className="bg-[#7047EB] hover:bg-[#5a3ad4] text-white py-3 px-6 rounded-xl text-base font-medium gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Customer
        </Button>
      </div>

      {/* SEARCH BOX */}
      <div className="relative shadow-sm">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <Input
          placeholder="Customer ka naam ya mobile number likhein..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-white rounded-xl border border-gray-200 py-4 px-5 pl-12 text-base focus:border-[#7047EB] focus:ring-2 focus:ring-[#F1EBFF]"
        />
      </div>

      {/* CUSTOMER CARDS */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-5 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full bg-gray-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 bg-gray-100 rounded w-1/2" />
                  <div className="h-4 bg-gray-100 rounded w-1/3" />
                </div>
              </div>
              <div className="flex gap-3 mt-4 pt-4 border-t border-gray-50">
                <div className="h-10 bg-gray-100 rounded-xl flex-1" />
                <div className="h-10 bg-gray-100 rounded-xl flex-1" />
                <div className="h-10 bg-gray-100 rounded-xl flex-1" />
              </div>
            </div>
          ))}
        </div>
      ) : customers.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 bg-[#F1EBFF] rounded-full flex items-center justify-center mx-auto mb-5">
            <Users className="w-10 h-10 text-[#7047EB]" />
          </div>
          <p className="text-gray-500 text-lg">Koi customer nahi mila</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {customers.map((customer) => (
            <div
              key={customer.id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-all"
            >
              {/* TOP ROW */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-full bg-[#F1EBFF] flex items-center justify-center flex-shrink-0">
                    <User className="w-7 h-7 text-[#7047EB]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {customer.name}
                    </h3>
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-gray-400" />
                      {customer.mobile}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9"
                    onClick={() => openDetail(customer)}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-blue-600"
                    onClick={() => {
                      setEditingCustomer(customer);
                      setFormData({
                        name: customer.name,
                        mobile: customer.mobile,
                      });
                      setDialogOpen(true);
                    }}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-red-600"
                    onClick={() => {
                      setDeletingId(customer.id);
                      setDeleteOpen(true);
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* BOTTOM STATS */}
              <div className="flex items-center gap-3 mt-4 flex-wrap">
                <div className="bg-purple-50 text-purple-700 rounded-xl px-3 py-2 text-sm flex items-center gap-1.5">
                  <Footprints className="w-4 h-4" />
                  <span className="font-semibold">{customer.total_repairs}</span>
                  <span className="opacity-80">Visits</span>
                </div>
                <div className="bg-green-50 text-green-700 rounded-xl px-3 py-2 text-sm flex items-center gap-1.5">
                  <IndianRupee className="w-4 h-4" />
                  <span className="font-semibold">{Number(customer.total_spent).toLocaleString()}</span>
                </div>
                <div className="bg-orange-50 text-orange-700 rounded-xl px-3 py-2 text-sm flex items-center gap-1.5">
                  <Star className="w-4 h-4" />
                  <span className="font-semibold">{customer.available_points || 0}</span>
                  <span className="opacity-80">Points</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-white rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl text-gray-900">
              {editingCustomer ? "Customer Edit Karein" : "Naya Customer Add Karein"}
            </DialogTitle>
            <DialogDescription>
              {editingCustomer
                ? "Customer ki details update karein"
                : "Customer ka naam aur mobile number daalein"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5 mt-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-base text-gray-700">Naam *</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="pl-10 py-3 text-base rounded-xl border-gray-200"
                  placeholder="Customer ka naam"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="mobile" className="text-base text-gray-700">Mobile Number *</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <Input
                  id="mobile"
                  type="tel"
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                  required
                  disabled={!!editingCustomer}
                  className="pl-10 py-3 text-base rounded-xl border-gray-200"
                  placeholder="10 digit mobile number"
                />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="flex-1 py-3 rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-[#7047EB] hover:bg-[#5a3ad4] text-white py-3 rounded-xl"
              >
                {submitting ? "Save ho raha hai..." : editingCustomer ? "Update" : "Add Customer"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Customer Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="bg-white rounded-2xl max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl text-gray-900">Customer Details</DialogTitle>
          </DialogHeader>
          {selectedCustomer && (
            <ScrollArea className="max-h-[70vh] pr-4">
              <div className="space-y-6">
                {/* Customer Info */}
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-[#F1EBFF] flex items-center justify-center flex-shrink-0">
                    <User className="w-8 h-8 text-[#7047EB]" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      {selectedCustomer.name}
                    </h3>
                    <p className="text-gray-500 flex items-center gap-1">
                      <Phone className="w-4 h-4" />
                      {selectedCustomer.mobile}
                    </p>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-purple-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-purple-700">
                      {customerDetails?.wallet?.available_points || 0}
                    </p>
                    <p className="text-xs text-purple-600 mt-1">Available Points</p>
                  </div>
                  <div className="bg-green-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-green-700">
                      {selectedCustomer.total_repairs}
                    </p>
                    <p className="text-xs text-green-600 mt-1">Total Visits</p>
                  </div>
                  <div className="bg-orange-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-orange-700">
                      Rs.{Number(selectedCustomer.total_spent).toLocaleString()}
                    </p>
                    <p className="text-xs text-orange-600 mt-1">Total Spent</p>
                  </div>
                </div>

                {/* Transaction History */}
                <div>
                  <h3 className="font-semibold text-gray-900 text-lg mb-3">
                    Transaction History
                  </h3>
                  {!customerDetails?.transactions?.length ? (
                    <p className="text-gray-500 text-center py-6">
                      Abhi koi transaction history nahi
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {customerDetails.transactions.map((tx: any) => (
                        <div
                          key={tx.id}
                          className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                        >
                          <div>
                            <p className="font-medium text-gray-900">
                              {tx.invoice_number}
                            </p>
                            <p className="text-sm text-gray-500">
                              {tx.repair_description || "General"}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">
                              Rs.{Number(tx.final_amount).toLocaleString()}
                            </p>
                            <p className="text-xs text-gray-400">
                              {new Date(tx.transaction_date).toLocaleDateString(
                                "en-IN"
                              )}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Alert */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="bg-white rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-gray-900">Customer Hataein?</DialogTitle>
            <DialogDescription>
              Ye customer permanently delete ho jayega aur uski saari data
              chali jayegi. Ye wapas nahi kar sakte.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              className="flex-1 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDelete}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white rounded-xl"
            >
              Hataein
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
