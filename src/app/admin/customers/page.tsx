"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Plus,
  Search,
  Phone,
  Wrench,
  Star,
  Trash2,
  Pencil,
  ChevronRight,
  IndianRupee,
  User,
  Mail,
  Users,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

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

  const [formData, setFormData] = useState({ name: "", mobile: "", email: "" });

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
    const timer = setTimeout(() => {
      loadCustomers(search || undefined);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, loadCustomers]);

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
      setFormData({ name: "", mobile: "", email: "" });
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
    setFormData({ name: "", mobile: "", email: "" });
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-500 mt-1">
            {customers.length} total customers
          </p>
        </div>
        <Button
          onClick={openAdd}
          className="bg-purple-600 hover:bg-purple-700 gap-2 text-base px-5 py-6 rounded-xl"
        >
          <Plus className="w-5 h-5" />
          Add Customer
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <Input
          placeholder="Name ya mobile number se search karein..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-12 py-6 text-base rounded-xl border-gray-200"
        />
      </div>

      {/* Customer Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-5 animate-pulse">
              <div className="h-6 bg-gray-100 rounded w-1/2 mb-3" />
              <div className="h-4 bg-gray-100 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : customers.length === 0 ? (
        <div className="text-center py-16">
          <Users className="w-16 h-16 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Koi customer nahi mila</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {customers.map((customer) => (
            <div
              key={customer.id}
              className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                    <User className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-lg">
                      {customer.name}
                    </h3>
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {customer.mobile}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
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
                        email: customer.email || "",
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

              <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-50">
                <div className="flex items-center gap-1.5 text-sm text-gray-600">
                  <Wrench className="w-4 h-4 text-gray-400" />
                  {customer.total_repairs} repairs
                </div>
                <div className="flex items-center gap-1.5 text-sm text-gray-600">
                  <IndianRupee className="w-4 h-4 text-gray-400" />
                  {Number(customer.total_spent).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">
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
              <Label htmlFor="name" className="text-base">Naam *</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="pl-10 py-3 text-base"
                  placeholder="Customer ka naam"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="mobile" className="text-base">Mobile Number *</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <Input
                  id="mobile"
                  type="tel"
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                  required
                  disabled={!!editingCustomer}
                  className="pl-10 py-3 text-base"
                  placeholder="10 digit mobile number"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-base">Email (Optional)</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="pl-10 py-3 text-base"
                  placeholder="email@example.com"
                />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="flex-1 py-3"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-purple-600 hover:bg-purple-700 py-3"
              >
                {submitting ? "Save ho raha hai..." : editingCustomer ? "Update" : "Add Customer"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Customer Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="rounded-2xl max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">Customer Details</DialogTitle>
          </DialogHeader>
          {selectedCustomer && (
            <ScrollArea className="max-h-[70vh] pr-4">
              <div className="space-y-6">
                {/* Customer Info */}
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center">
                    <User className="w-8 h-8 text-purple-600" />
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
                  <div className="bg-blue-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-blue-700">
                      {selectedCustomer.total_repairs}
                    </p>
                    <p className="text-xs text-blue-600 mt-1">Total Repairs</p>
                  </div>
                  <div className="bg-green-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-green-700">
                      Rs.{Number(selectedCustomer.total_spent).toLocaleString()}
                    </p>
                    <p className="text-xs text-green-600 mt-1">Total Spent</p>
                  </div>
                </div>

                {/* Repair History */}
                <div>
                  <h3 className="font-semibold text-gray-900 text-lg mb-3">
                    Repair History
                  </h3>
                  {!customerDetails?.transactions?.length ? (
                    <p className="text-gray-500 text-center py-6">
                      Abhi koi repair history nahi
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
                              {tx.repair_description || "General Repair"}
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
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Customer Hataein?</DialogTitle>
            <DialogDescription>
              Ye customer permanently delete ho jayega aur uski saari data
              chali jayegi. Ye wapas nahi kar sakte.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDelete}
              className="flex-1 bg-red-600 hover:bg-red-700"
            >
              Hataein
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
