"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Download, TrendingUp, Users, Wrench, IndianRupee } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

async function apiFetch(path: string) {
  const res = await fetch(path);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: `Error ${res.status}` }));
    throw new Error(err.error || "Kuch gadbad ho gayi");
  }
  return res.json();
}

export default function ReportsPage() {
  const [period, setPeriod] = useState<string>("weekly");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const d = await apiFetch(`/api/reports?type=report&period=${period}`);
      setData(d);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports</h1>
          <p className="text-gray-500 mt-1">Apke shop ki performance dekhein</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={period} onValueChange={(v) => { if (v) setPeriod(v); }}>
            <SelectTrigger className="w-40 py-3 text-base rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="weekly">Hafta</SelectItem>
              <SelectItem value="monthly">Mahina</SelectItem>
              <SelectItem value="yearly">Saal</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : data ? (
        <>
          {/* Summary Stat Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Total Customers */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <div className="w-12 h-12 rounded-xl bg-[#F1EBFF] flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-[#7047EB]" />
              </div>
              <p className="text-sm text-gray-500 mb-1">Total Customers</p>
              <p className="text-2xl font-bold text-gray-900">{data?.summary?.total_customers || 0}</p>
            </div>

            {/* Total Repairs */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <div className="w-12 h-12 rounded-xl bg-[#EAF3FF] flex items-center justify-center mb-4">
                <Wrench className="w-6 h-6 text-blue-600" />
              </div>
              <p className="text-sm text-gray-500 mb-1">Total Transactions</p>
              <p className="text-2xl font-bold text-gray-900">{data?.summary?.total_transactions || 0}</p>
            </div>

            {/* Total Revenue */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <div className="w-12 h-12 rounded-xl bg-[#E7F9F0] flex items-center justify-center mb-4">
                <IndianRupee className="w-6 h-6 text-green-600" />
              </div>
              <p className="text-sm text-gray-500 mb-1">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">
                Rs.{Number(data?.summary?.total_revenue || 0).toLocaleString()}
              </p>
            </div>

            {/* Points Distributed */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <div className="w-12 h-12 rounded-xl bg-[#FFF2E2] flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-orange-500" />
              </div>
              <p className="text-sm text-gray-500 mb-1">Points Distributed</p>
              <p className="text-2xl font-bold text-gray-900">
                {data?.summary?.total_points_issued || 0}
              </p>
            </div>
          </div>

          {/* Chart Section */}
          {data?.dailyRevenue && data.dailyRevenue.length > 0 && (
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-xl">
                  {period === "weekly" ? "Weekly" : period === "monthly" ? "Monthly" : "Yearly"} Sales
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.dailyRevenue}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis
                        dataKey="transaction_date"
                        tick={{ fontSize: 12 }}
                        stroke="#9ca3af"
                      />
                      <YAxis
                        tick={{ fontSize: 12 }}
                        stroke="#9ca3af"
                        tickFormatter={(v) => `Rs.${v}`}
                      />
                      <Tooltip
                        formatter={(value) => [`Rs.${Number(value).toLocaleString()}`, "Revenue"]}
                        contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }}
                      />
                      <Bar dataKey="revenue" fill="#7047EB" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <p className="text-gray-500 text-lg">Koi data available nahi hai</p>
        </div>
      )}
    </div>
  );
}
