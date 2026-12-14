"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import {
  Users,
  Receipt,
  IndianRupee,
  Star,
  Ticket,
  Gift,
  Clock,
  ArrowRight,
  Gift as GiftIcon,
  Building2,
  Plus,
  CheckCircle,
} from "lucide-react";

type PlatformClient = {
  shop: {
    id: string;
    name: string;
    is_active: number;
    primary_color: string;
    secondary_color: string;
  };
  customer_count: number;
  total_transactions: number;
  total_revenue: number;
};

function PlatformDashboard() {
  const [clients, setClients] = useState<PlatformClient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/clients")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.clients) setClients(data.clients);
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

  const activeClients = clients.filter((c) => c.shop.is_active === 1).length;
  const totalCustomers = clients.reduce((n, c) => n + c.customer_count, 0);
  const totalTxns = clients.reduce((n, c) => n + c.total_transactions, 0);
  const totalRevenue = clients.reduce((n, c) => n + c.total_revenue, 0);

  const sortedClients = [...clients].sort((a, b) => b.total_revenue - a.total_revenue);

  const currentDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const statCards = [
    {
      title: "Total Clients",
      value: clients.length,
      sub: `${activeClients} active`,
      icon: Building2,
      iconBg: "bg-[#F1EBFF]",
      iconColor: "text-[#7047EB]",
    },
    {
      title: "Total Customers",
      value: totalCustomers,
      sub: "across all clients",
      icon: Users,
      iconBg: "bg-[#EAF3FF]",
      iconColor: "text-[#3B82F6]",
    },
    {
      title: "Total Transactions",
      value: totalTxns,
      sub: "across all clients",
      icon: Receipt,
      iconBg: "bg-[#E7F9F0]",
      iconColor: "text-[#16B978]",
    },
    {
      title: "Total Sales",
      value: "Rs." + Number(totalRevenue).toLocaleString(),
      sub: "all-time revenue",
      icon: IndianRupee,
      iconBg: "bg-[#FFF2E2]",
      iconColor: "text-[#FF9F43]",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Platform Dashboard</h1>
          <p className="text-base text-gray-500 mt-1">
            Saare Guppshup client businesses ka summary
          </p>
          <p className="text-sm text-gray-400 mt-1">{currentDate}</p>
        </div>
        <Link
          href="/admin/clients"
          className="inline-flex items-center gap-2 rounded-xl bg-[#7047EB] text-white font-semibold px-4 py-2.5 shadow-sm hover:bg-[#5B21E6] transition-colors"
        >
          <Plus className="w-4 h-4" /> Naya Client Add karein
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className="relative bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6 overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-[#F1EBFF] rounded-t-2xl" />
              <div className="flex items-start md:items-center gap-3 md:gap-4">
                <div
                  className={`hidden md:flex w-14 h-14 rounded-2xl ${stat.iconBg} items-center justify-center flex-shrink-0`}
                >
                  <Icon size={26} className={stat.iconColor} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs md:text-sm text-gray-500">{stat.title}</p>
                  <p className="text-2xl md:text-3xl font-bold text-gray-900 mt-0.5 break-words">
                    {stat.value}
                  </p>
                  {stat.sub && (
                    <p className="text-xs text-gray-400 mt-1">{stat.sub}</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Client Performance */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F1EBFF] flex items-center justify-center flex-shrink-0">
              <Building2 size={20} className="text-[#7047EB]" />
            </div>
            <h3 className="font-semibold text-gray-900 text-lg">Client Performance</h3>
          </div>
          <Link
            href="/admin/clients"
            className="text-sm font-medium text-[#7047EB] hover:underline flex items-center gap-1"
          >
            Manage Clients <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 text-xs uppercase tracking-wide border-b border-gray-100">
                <th className="px-6 py-3 font-semibold">Client</th>
                <th className="px-4 py-3 font-semibold">Customers</th>
                <th className="px-4 py-3 font-semibold">Transactions</th>
                <th className="px-4 py-3 font-semibold">Revenue</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {sortedClients.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                    Abhi koi client nahi — "Naya Client Add karein" se pehla business banayein
                  </td>
                </tr>
              ) : (
                sortedClients.map((c) => (
                  <tr key={c.shop.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${c.shop.primary_color || "#7047EB"}, ${c.shop.secondary_color || "#3B82F6"})`,
                          }}
                        >
                          {c.shop.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-gray-900">{c.shop.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-gray-700">{c.customer_count}</td>
                    <td className="px-4 py-4 text-gray-700">{c.total_transactions}</td>
                    <td className="px-4 py-4 font-semibold text-gray-900">
                      Rs.{Number(c.total_revenue).toLocaleString()}
                    </td>
                    <td className="px-4 py-4">
                      {c.shop.is_active === 1 ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <CheckCircle className="w-3 h-3" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-[11px] font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                          Inactive
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { data: session } = useSession();
  const isSuperAdmin = session?.user?.role === "super_admin";

  // While the session is still loading, don't flash the shop view then swap
  if (session === undefined) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isSuperAdmin) {
    return <PlatformDashboard />;
  }

  return <ShopDashboard />;
}

function ShopDashboard() {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalTransactions: 0,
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
        const s = statsData?.summary || {};
        setStats({
          totalCustomers: s.total_customers || 0,
          totalTransactions: s.total_transactions || 0,
          totalRevenue: s.total_revenue || 0,
          totalPointsDistributed: s.total_points_issued || 0,
          totalScratchCards: s.total_scratch_cards || 0,
          totalGiftsRedeemed: s.total_gifts_redeemed || 0,
          pendingRedemptions: Array.isArray(redData) ? redData.length : 0,
        });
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
      iconBg: "bg-[#F1EBFF]",
      iconColor: "text-[#7047EB]",
    },
    {
      title: "Total Transactions",
      value: stats.totalTransactions,
      icon: Receipt,
      iconBg: "bg-[#EAF3FF]",
      iconColor: "text-[#3B82F6]",
    },
    {
      title: "Total Sales",
      value: "Rs." + Number(stats.totalRevenue).toLocaleString(),
      icon: IndianRupee,
      iconBg: "bg-[#E7F9F0]",
      iconColor: "text-[#16B978]",
    },
    {
      title: "Points Given",
      value: stats.totalPointsDistributed,
      icon: Star,
      iconBg: "bg-[#FFF2E2]",
      iconColor: "text-[#FF9F43]",
    },
    {
      title: "Scratch Cards",
      value: stats.totalScratchCards,
      icon: Ticket,
      iconBg: "bg-[#F1EBFF]",
      iconColor: "text-[#7047EB]",
    },
    {
      title: "Gifts Redeemed",
      value: stats.totalGiftsRedeemed,
      icon: Gift,
      iconBg: "bg-[#E7F9F0]",
      iconColor: "text-[#16B978]",
    },
  ];

  const currentDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-base text-gray-500 mt-1">
          Aaj apne shop ka summary dekhein
        </p>
        <p className="text-sm text-gray-400 mt-1">{currentDate}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-5">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className="relative bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6 overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-[#F1EBFF] rounded-t-2xl" />
              <div className="flex items-start md:items-center gap-3 md:gap-4">
                <div
                  className={`hidden md:flex w-14 h-14 rounded-2xl ${stat.iconBg} items-center justify-center flex-shrink-0`}
                >
                  <Icon size={26} className={stat.iconColor} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs md:text-sm text-gray-500">{stat.title}</p>
                  <p className="text-2xl md:text-3xl font-bold text-gray-900 mt-0.5 break-words">
                    {stat.value}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pending Redemptions Banner */}
      {stats.pendingRedemptions > 0 && (
        <Link href="/admin/redemptions">
          <div className="w-full bg-[#FFF2E2] border border-orange-200 rounded-2xl p-5 flex items-center gap-5 cursor-pointer hover:bg-[#FFEDCC] transition-colors">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Clock className="w-6 h-6 text-orange-500" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-gray-900 text-base">
                {stats.pendingRedemptions} Gift Requests Waiting
              </p>
              <p className="text-sm text-gray-500 mt-0.5">
                Customers ne gifts redeem kiye hain, approve karne ke liye click
                karein
              </p>
            </div>
            <ArrowRight className="w-6 h-6 text-orange-500 flex-shrink-0" />
          </div>
        </Link>
      )}

      {/* Two Column Sections */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Transactions */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EAF3FF] flex items-center justify-center flex-shrink-0">
              <Receipt size={20} className="text-[#3B82F6]" />
            </div>
            <h3 className="font-semibold text-gray-900 text-lg">
              Recent Transactions
            </h3>
          </div>
          <div className="divide-y divide-gray-50">
            {recentTransactions.length === 0 ? (
              <p className="p-6 text-center text-gray-400">
                Abhi koi transaction nahi hua
              </p>
            ) : (
              recentTransactions.map((txn: any) => (
                <div
                  key={txn.id}
                  className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {txn.customer_name}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {txn.invoice_number}
                    </p>
                  </div>
                  <p className="font-semibold text-gray-900">
                    Rs.{Number(txn.final_amount).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Gift Requests */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E7F9F0] flex items-center justify-center flex-shrink-0">
              <GiftIcon size={20} className="text-[#16B978]" />
            </div>
            <h3 className="font-semibold text-gray-900 text-lg">
              Gift Requests
            </h3>
          </div>
          <div className="divide-y divide-gray-50">
            {pendingRedemptions.length === 0 ? (
              <p className="p-6 text-center text-gray-400">
                Koi pending request nahi
              </p>
            ) : (
              pendingRedemptions.map((r: any) => (
                <div
                  key={r.id}
                  className="px-6 py-4 hover:bg-gray-50 transition-colors"
                >
                  <p className="font-medium text-gray-900">
                    {r.customer_name}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {r.gift_name}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
