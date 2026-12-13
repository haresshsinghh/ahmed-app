"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Users,
  Wrench,
  IndianRupee,
  Star,
  Ticket,
  Gift,
  CheckCircle,
  Clock,
  ArrowRight,
} from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalRepairs: 0,
    totalRevenue: 0,
    totalPointsDistributed: 0,
    totalScratchCards: 0,
    totalGiftsRedeemed: 0,
    pendingRedemptions: 0,
  });
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [pendingRedemptions, setPendingRedemptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/reports?type=overview"),
      fetch("/api/transactions"),
      fetch("/api/redemptions?status=pending"),
    ])
      .then(async ([statsRes, txnsRes, redRes]) => {
        const [statsData, txnsData, redData] = await Promise.all([
          statsRes.json(),
          txnsRes.json(),
          redRes.json(),
        ]);
        setStats(statsData);
        setRecentTransactions((txnsData || []).slice(0, 5));
        setPendingRedemptions((redData || []).slice(0, 5));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Customers",
      value: stats.totalCustomers,
      icon: Users,
      color: "bg-purple-100 text-purple-700",
    },
    {
      title: "Total Repairs",
      value: stats.totalRepairs,
      icon: Wrench,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Total Revenue",
      value: "Rs." + Number(stats.totalRevenue).toLocaleString(),
      icon: IndianRupee,
      color: "bg-green-100 text-green-700",
    },
    {
      title: "Points Given",
      value: stats.totalPointsDistributed,
      icon: Star,
      color: "bg-orange-100 text-orange-700",
    },
    {
      title: "Scratch Cards",
      value: stats.totalScratchCards,
      icon: Ticket,
      color: "bg-pink-100 text-pink-700",
    },
    {
      title: "Gifts Redeemed",
      value: stats.totalGiftsRedeemed,
      icon: Gift,
      color: "bg-teal-100 text-teal-700",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Apke shop ka summary</p>
      </div>

      {/* Stats Cards - Big and Simple */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
            >
              <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center mb-3`}>
                <Icon size={24} />
              </div>
              <p className="text-sm text-gray-500 mb-1">{stat.title}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* Pending Redemptions Alert */}
      {stats.pendingRedemptions > 0 && (
        <Link href="/admin/redemptions">
          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-5 flex items-center gap-4 cursor-pointer hover:bg-orange-100 transition-colors">
            <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900">
                {stats.pendingRedemptions} Gift Requests Waiting
              </p>
              <p className="text-sm text-gray-500">
                Customers ne gifts redeem kiye hain, approve karne ke liye click karein
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-orange-600" />
          </div>
        </Link>
      )}

      {/* Recent Activity */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Repairs */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 text-lg">Recent Repairs</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {recentTransactions.length === 0 ? (
              <p className="p-6 text-center text-gray-400">Abhi koi repair nahi hua</p>
            ) : (
              recentTransactions.map((txn: any) => (
                <div key={txn.id} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{txn.customer_name}</p>
                    <p className="text-xs text-gray-500">{txn.invoice_number}</p>
                  </div>
                  <p className="font-semibold text-gray-900">
                    Rs.{Number(txn.final_amount).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pending Gifts */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 text-lg">Gift Requests</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {pendingRedemptions.length === 0 ? (
              <p className="p-6 text-center text-gray-400">Koi pending request nahi</p>
            ) : (
              pendingRedemptions.map((r: any) => (
                <div key={r.id} className="px-5 py-3">
                  <p className="font-medium text-gray-900">{r.customer_name}</p>
                  <p className="text-xs text-gray-500">{r.gift_name}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
