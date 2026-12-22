"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  CreditCard,
  FolderKanban,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  UserCheck,
  UserCog,
  Users,
  X,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/layout/Logo";
import { useAuth } from "@/components/providers/AuthProvider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/marketplace";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const USER_NAV: NavItem[] = [
  { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
  { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
  { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
  { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: Store },
  { href: "/dashboard/user/profile", label: "Profile Settings", icon: UserCog },
];

const SELLER_NAV: NavItem[] = [
  { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/seller/listings", label: "My Listings", icon: Package },
  { href: "/dashboard/seller/listings/create", label: "Create Listing", icon: PlusCircle },
  { href: "/dashboard/seller/sales", label: "My Sales", icon: Store },
  { href: "/dashboard/seller/purchases", label: "My Purchases", icon: ShoppingBag },
  { href: "/dashboard/seller/profile", label: "Store & Profile", icon: UserCog },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/dashboard/admin", label: "Analytics Overview", icon: LayoutDashboard },
  { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
  { href: "/dashboard/admin/sellers", label: "Manage Sellers", icon: UserCheck },
  { href: "/dashboard/admin/listings", label: "Manage Listings", icon: Package },
  { href: "/dashboard/admin/categories", label: "Manage Categories", icon: FolderKanban },
  { href: "/dashboard/admin/orders", label: "Manage Orders", icon: ShoppingBag },
  { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
  { href: "/dashboard/admin/reviews", label: "Manage Reviews", icon: Star },
];

interface DashboardShellProps {
  allowedRoles: UserRole[];
  requireApprovedSeller?: boolean;
  title: string;
  children: ReactNode;
}

export function DashboardShell({
  allowedRoles,
  requireApprovedSeller = false,
  title,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!allowedRoles.includes(user.role)) {
      router.replace("/unauthorized");
    }
  }, [user, isLoading, allowedRoles, pathname, router]);

  if (isLoading || !user || !allowedRoles.includes(user.role)) {
    return (
      <div className="flex min-h-screen bg-muted/30 p-6">
        <div className="mx-auto w-full max-w-6xl space-y-6">
          <Skeleton className="h-14 w-full rounded-2xl" />
          <div className="grid gap-6 md:grid-cols-4">
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
          </div>
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  const navItems =
    user.role === "admin" ? ADMIN_NAV : user.role === "seller" ? SELLER_NAV : USER_NAV;

  const isPendingOrRejectedSeller =
    requireApprovedSeller && user.role === "seller" && user.sellerStatus !== "approved";

  const handleLogout = async () => {
    await signOut();
    toast.success("Signed out successfully.");
    router.push("/");
  };

  const workspaceLabel =
    user.role === "admin"
      ? "Admin Panel"
      : user.role === "seller"
        ? "Seller Workspace"
        : "Buyer Workspace";

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-muted/25">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card lg:sticky lg:top-16 lg:flex lg:h-[calc(100vh-4rem)]">
        <div className="flex h-14 items-center gap-2 border-b border-border px-5">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span className="font-heading text-sm font-bold tracking-tight text-foreground">
            {workspaceLabel}
          </span>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Logout</span>
          </button>
        </nav>

        <div className="border-t border-border p-4">
          <Link
            href="/"
            className={cn(buttonVariants({ variant: "outline" }), "w-full justify-start rounded-xl")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Marketplace Home
          </Link>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col bg-card border-r border-border shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-border px-5">
              <Logo />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="rounded-lg p-1.5 hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-4 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  void handleLogout();
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 cursor-pointer"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>Logout</span>
              </button>
            </nav>
            <div className="border-t border-border p-4">
              <Link
                href="/"
                onClick={() => setSidebarOpen(false)}
                className={cn(buttonVariants({ variant: "outline" }), "w-full justify-start rounded-xl")}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Marketplace Home
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-16 z-30 flex h-14 items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open dashboard menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-heading text-lg font-extrabold tracking-tight sm:text-xl truncate">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-none">{user.name}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
                <ShieldCheck className="h-3 w-3" />
                {user.role}
                {user.role === "seller" && user.sellerStatus ? ` • ${user.sellerStatus}` : ""}
              </p>
            </div>
            <Avatar className="h-9 w-9 border border-border">
              <AvatarImage src={user.profileImage} alt={user.name} />
              <AvatarFallback className="bg-primary/15 text-primary text-xs font-bold">
                {user.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {isPendingOrRejectedSeller ? (
            <div className="mx-auto max-w-xl py-12">
              <Card className="rounded-3xl border-amber-200 bg-card shadow-sm">
                <CardContent className="space-y-4 p-8 text-center">
                  <div
                    className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
                      user.sellerStatus === "rejected"
                        ? "bg-destructive/10 text-destructive"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {user.sellerStatus === "rejected" ? (
                      <XCircle className="h-8 w-8" />
                    ) : (
                      <Clock className="h-8 w-8" />
                    )}
                  </div>
                  <h2 className="font-heading text-2xl font-extrabold">
                    {user.sellerStatus === "rejected"
                      ? "Seller Account Rejected"
                      : "Seller Account Pending Approval"}
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {user.sellerStatus === "rejected"
                      ? "Your seller verification request was not approved. Please contact support or review your account details."
                      : "Your seller account has been created and is awaiting admin approval. Once approved, you will unlock listing creation, sales management, and seller analytics."}
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <Link href="/listings" className={cn(buttonVariants(), "rounded-xl")}>
                      Browse Marketplace
                    </Link>
                    <Link
                      href="/dashboard/seller/purchases"
                      className={cn(buttonVariants({ variant: "outline" }), "rounded-xl")}
                    >
                      View My Purchases
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
