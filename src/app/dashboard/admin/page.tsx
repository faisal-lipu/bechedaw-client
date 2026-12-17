"use client";

import { useEffect, useState } from "react";
import { CreditCard, Package, ShoppingBag, UserCheck, Users } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/format";

interface AdminAnalytics {
  overview: {
    totalUsers: number;
    totalSellers: number;
    pendingSellers: number;
    approvedSellers: number;
    totalListings: number;
    activeListings: number;
    pendingListings: number;
    soldListings: number;
    totalOrders: number;
    paidOrders: number;
    totalRevenue: number;
    pendingApplications: number;
  };
  listingDistribution: Array<{ status: string; count: number }>;
  popularCategories: Array<{ name: string; listingCount: number; activeCount: number }>;
  monthlyOrders: Array<{ month: string; orders: number; revenue: number }>;
  monthlyListings: Array<{ month: string; listings: number }>;
  applicationTrends: Array<{ month: string; pending: number; approved: number; rejected: number }>;
}

const PIE_COLORS = ["#0f766e", "#f59e0b", "#4f46e5", "#ef4444"];

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<AdminAnalytics>("/analytics/admin", { authRequired: true })
      .then((res) => setData(res))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell allowedRoles={["admin"]} title="Admin Analytics Overview">
      {loading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-72 rounded-2xl" />
            <Skeleton className="h-72 rounded-2xl" />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <Card className="rounded-2xl border-border/80">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Buyers</p>
                  <p className="font-heading mt-1 text-2xl font-extrabold">
                    {data?.overview.totalUsers ?? 0}
                  </p>
                </div>
                <Users className="h-7 w-7 text-primary" />
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/80">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Sellers</p>
                  <p className="font-heading mt-1 text-2xl font-extrabold">
                    {data?.overview.totalSellers ?? 0}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {data?.overview.pendingSellers ?? 0} pending &bull;{" "}
                    {data?.overview.approvedSellers ?? 0} approved
                  </p>
                </div>
                <UserCheck className="h-7 w-7 text-amber-600" />
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/80">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Total Listings</p>
                  <p className="font-heading mt-1 text-2xl font-extrabold">
                    {data?.overview.totalListings ?? 0}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {data?.overview.activeListings ?? 0} active &bull;{" "}
                    {data?.overview.pendingListings ?? 0} pending
                  </p>
                </div>
                <Package className="h-7 w-7 text-sky-600" />
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/80">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Total Orders</p>
                  <p className="font-heading mt-1 text-2xl font-extrabold">
                    {data?.overview.totalOrders ?? 0}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {data?.overview.paidOrders ?? 0} paid
                  </p>
                </div>
                <ShoppingBag className="h-7 w-7 text-indigo-600" />
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/80">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Total Revenue</p>
                  <p className="font-heading mt-1 text-xl font-extrabold text-primary">
                    {formatBDT(data?.overview.totalRevenue ?? 0)}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {data?.overview.pendingApplications ?? 0} pending apps
                  </p>
                </div>
                <CreditCard className="h-7 w-7 text-emerald-600" />
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="rounded-2xl border-border/80 lg:col-span-7">
              <CardHeader>
                <CardTitle className="font-heading text-base font-bold">
                  Monthly Order &amp; Revenue Trends
                </CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                {!data?.monthlyOrders?.length ? (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                    No monthly order data yet.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.monthlyOrders}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="month" fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#0f766e"
                        fill="#0f766e"
                        fillOpacity={0.18}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/80 lg:col-span-5">
              <CardHeader>
                <CardTitle className="font-heading text-base font-bold">
                  Listing Status Distribution
                </CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                {!data?.listingDistribution?.length ? (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                    No listing distribution available.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.listingDistribution}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        label
                      >
                        {data.listingDistribution.map((entry, idx) => (
                          <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="rounded-2xl border-border/80">
              <CardHeader>
                <CardTitle className="font-heading text-base font-bold">
                  Popular Categories by Listing Count
                </CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                {!data?.popularCategories?.length ? (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                    No category listing stats yet.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.popularCategories}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" fontSize={11} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="listingCount" fill="#d97706" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/80">
              <CardHeader>
                <CardTitle className="font-heading text-base font-bold">
                  Monthly New Listings Trend
                </CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                {!data?.monthlyListings?.length ? (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                    No monthly listing data yet.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.monthlyListings}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="month" fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="listings" fill="#0f766e" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
