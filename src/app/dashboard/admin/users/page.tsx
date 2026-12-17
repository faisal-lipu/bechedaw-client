"use client";

import { useEffect, useState } from "react";
import { Ban, CheckCircle2, Eye, Search, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { OrderItem, PaginatedResponse, UserProfile } from "@/types/marketplace";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [banTarget, setBanTarget] = useState<UserProfile | null>(null);
  const [promoteTarget, setPromoteTarget] = useState<UserProfile | null>(null);
  const [detailData, setDetailData] = useState<{ user: UserProfile; orders: OrderItem[] } | null>(
    null,
  );

  const loadUsers = (q = search) => {
    const qs = q.trim() ? `?search=${encodeURIComponent(q.trim())}` : "";
    apiFetch<PaginatedResponse<UserProfile>>(`/admin/users${qs}`, { authRequired: true })
      .then((res) => setUsers(res.items || []))
      .catch((err) => toast.error((err as Error).message || "Failed to load users."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpenDetails = async (userId: string) => {
    try {
      const details = await apiFetch<{ user: UserProfile; orders: OrderItem[] }>(
        `/admin/users/${userId}`,
        { authRequired: true },
      );
      setDetailData(details);
    } catch (err) {
      toast.error((err as Error).message || "Failed to load user details.");
    }
  };

  const handleToggleBan = async () => {
    if (!banTarget) return;
    setBusyId(banTarget.id);
    try {
      await apiFetch(`/admin/users/${banTarget.id}/ban`, {
        method: "PATCH",
        authRequired: true,
        body: JSON.stringify({ isBanned: !banTarget.isBanned }),
      });
      toast.success(banTarget.isBanned ? "User unbanned" : "User banned");
      setBanTarget(null);
      loadUsers();
    } catch (err) {
      toast.error((err as Error).message || "Could not update ban status.");
    } finally {
      setBusyId(null);
    }
  };

  const handlePromote = async () => {
    if (!promoteTarget) return;
    setBusyId(promoteTarget.id);
    try {
      await apiFetch(`/admin/users/${promoteTarget.id}/promote`, {
        method: "PATCH",
        authRequired: true,
      });
      toast.success(`${promoteTarget.name} promoted to Verified Seller!`);
      setPromoteTarget(null);
      loadUsers();
    } catch (err) {
      toast.error((err as Error).message || "Could not promote user.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardShell allowedRoles={["admin"]} title="Manage Users">
      <div className="space-y-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadUsers(search);
          }}
          className="flex flex-wrap gap-2"
        >
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search buyers by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 rounded-xl pl-9"
            />
          </div>
          <Button type="submit" className="h-10 rounded-xl">
            Search
          </Button>
        </form>

        {loading ? (
          <Skeleton className="h-64 w-full rounded-2xl" />
        ) : users.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">No user accounts found.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-4 py-3.5">Joined</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/25">
                    <td className="px-5 py-4">
                      <p className="font-heading font-bold">{u.name}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-4 py-4">
                      <Badge
                        variant="outline"
                        className={
                          u.isBanned
                            ? "bg-rose-100 text-rose-800 border-rose-200"
                            : "bg-emerald-100 text-emerald-800 border-emerald-200"
                        }
                      >
                        {u.isBanned ? "Banned" : "Active"}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => void handleOpenDetails(u.id)}
                          className="rounded-lg"
                        >
                          <Eye className="mr-1 h-3.5 w-3.5" />
                          Details
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setPromoteTarget(u)}
                          className="rounded-lg"
                        >
                          <UserPlus className="mr-1 h-3.5 w-3.5" />
                          Promote Seller
                        </Button>
                        <Button
                          size="sm"
                          variant={u.isBanned ? "outline" : "destructive"}
                          onClick={() => setBanTarget(u)}
                          className="rounded-lg"
                        >
                          {u.isBanned ? (
                            <>
                              <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                              Unban
                            </>
                          ) : (
                            <>
                              <Ban className="mr-1 h-3.5 w-3.5" />
                              Ban
                            </>
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(banTarget)}
        onOpenChange={(open) => !open && setBanTarget(null)}
        title={banTarget?.isBanned ? "Unban User?" : "Ban User?"}
        description={
          banTarget?.isBanned
            ? `Restore platform access for ${banTarget?.name}?`
            : `Suspend ${banTarget?.name} from signing in or placing orders?`
        }
        confirmLabel={banTarget?.isBanned ? "Unban User" : "Ban User"}
        variant={banTarget?.isBanned ? "default" : "destructive"}
        loading={busyId === banTarget?.id}
        onConfirm={handleToggleBan}
      />

      <ConfirmDialog
        open={Boolean(promoteTarget)}
        onOpenChange={(open) => !open && setPromoteTarget(null)}
        title="Promote User to Verified Seller?"
        description={`Grant ${promoteTarget?.name} immediate approved seller privileges to list products?`}
        confirmLabel="Promote to Seller"
        variant="default"
        loading={busyId === promoteTarget?.id}
        onConfirm={handlePromote}
      />

      <Dialog open={Boolean(detailData)} onOpenChange={(open) => !open && setDetailData(null)}>
        <DialogContent className="sm:max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold">
              User Details: {detailData?.user.name}
            </DialogTitle>
          </DialogHeader>
          {detailData && (
            <div className="space-y-4 text-sm">
              <div className="rounded-xl bg-muted/40 p-3.5 text-xs space-y-1">
                <p>Email: {detailData.user.email}</p>
                <p>Phone: {detailData.user.phone || "—"}</p>
                <p>Address: {detailData.user.address || "—"}</p>
              </div>
              <div>
                <p className="font-semibold mb-2">
                  Recent Orders ({detailData.orders.length})
                </p>
                {detailData.orders.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No orders placed.</p>
                ) : (
                  <div className="max-h-56 space-y-2 overflow-y-auto">
                    {detailData.orders.map((o) => (
                      <div
                        key={o._id}
                        className="flex items-center justify-between rounded-lg border border-border p-2.5 text-xs"
                      >
                        <span className="font-medium truncate max-w-[200px]">
                          {o.listingSnapshot?.title || `#${o._id.slice(-8)}`}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-primary">{formatBDT(o.amount)}</span>
                          <StatusBadge status={o.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}
