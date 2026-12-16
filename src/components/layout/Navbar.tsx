"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  UserCog,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/layout/Logo";
import { useAuth } from "@/components/providers/AuthProvider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { NotificationItem } from "@/types/marketplace";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, signOut } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    let active = true;

    apiFetch<{ items: NotificationItem[]; unreadCount: number }>("/notifications", {
      authRequired: true,
    })
      .then((res) => {
        if (active) {
          setNotifications(res.items || []);
          setUnreadCount(res.unreadCount || 0);
        }
      })
      .catch(() => {
        // Non-blocking notification fetch
      });

    return () => {
      active = false;
    };
  }, [user, pathname]);

  const activeNotifications = user ? notifications : [];
  const activeUnreadCount = user ? unreadCount : 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setMobileMenuOpen(false);
    router.push(q ? `/listings?search=${encodeURIComponent(q)}` : "/listings");
  };

  const handleLogout = async () => {
    await signOut();
    toast.success("Logged out successfully.");
    router.push("/");
  };

  const markAllNotificationsRead = async () => {
    try {
      await apiFetch("/notifications/read-all", { method: "PATCH", authRequired: true });
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      // Ignore error
    }
  };

  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "seller"
        ? "/dashboard/seller"
        : "/dashboard/user";

  const ordersHref =
    user?.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders";

  const profileHref =
    user?.role === "seller"
      ? "/dashboard/seller/profile"
      : user?.role === "admin"
        ? "/dashboard/admin"
        : "/dashboard/user/profile";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Logo />

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-secondary text-primary font-semibold"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <form onSubmit={handleSearch} className="hidden flex-1 max-w-sm md:flex">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search phones, furniture, bikes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 rounded-xl pl-9 pr-3 bg-muted/50 border-border/80 focus-visible:bg-background"
            />
          </div>
        </form>

        <div className="hidden items-center gap-2.5 lg:flex">
          {isLoading ? (
            <div className="h-9 w-28 animate-pulse rounded-xl bg-muted" />
          ) : user ? (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Notifications"
                  className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "relative rounded-xl")}
                >
                  <Bell className="h-4 w-4" />
                  {activeUnreadCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                      {activeUnreadCount > 9 ? "9+" : activeUnreadCount}
                    </span>
                  )}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80 rounded-xl p-2">
                  <div className="flex items-center justify-between px-2 py-1.5">
                    <span className="text-sm font-semibold">Notifications</span>
                    {activeUnreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <DropdownMenuSeparator />
                  {activeNotifications.length === 0 ? (
                    <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                      No notifications yet.
                    </p>
                  ) : (
                    <div className="max-h-72 overflow-y-auto space-y-1">
                      {activeNotifications.slice(0, 6).map((n) => (
                        <DropdownMenuItem
                          key={n._id}
                          onClick={() => n.link && router.push(n.link)}
                          className={`flex flex-col items-start gap-0.5 rounded-lg p-2.5 cursor-pointer ${
                            !n.isRead ? "bg-secondary/60" : ""
                          }`}
                        >
                          <span className="text-xs font-semibold text-foreground">{n.title}</span>
                          <span className="text-xs text-muted-foreground line-clamp-2">
                            {n.message}
                          </span>
                        </DropdownMenuItem>
                      ))}
                    </div>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-2 rounded-full border border-border/80 bg-card p-1 pr-3 transition-colors hover:bg-muted focus:outline-none">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.profileImage} alt={user.name} />
                    <AvatarFallback className="bg-primary/15 text-primary text-xs font-bold">
                      {user.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-semibold max-w-[120px] truncate">
                    {user.name}
                  </span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-xl">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-0.5">
                        <p className="text-sm font-semibold text-foreground">{user.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-primary">
                          {user.role}
                          {user.role === "seller" && user.sellerStatus
                            ? ` (${user.sellerStatus})`
                            : ""}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => router.push(dashboardHref)}
                    className="cursor-pointer"
                  >
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </DropdownMenuItem>
                  {user.role === "seller" && (
                    <DropdownMenuItem
                      onClick={() => router.push("/dashboard/seller/listings")}
                      className="cursor-pointer"
                    >
                      <Package className="mr-2 h-4 w-4" />
                      My Listings
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onClick={() => router.push(ordersHref)}
                    className="cursor-pointer"
                  >
                    <ShoppingBag className="mr-2 h-4 w-4" />
                    My Orders
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => router.push(profileHref)}
                    className="cursor-pointer"
                  >
                    <UserCog className="mr-2 h-4 w-4" />
                    Profile Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    variant="destructive"
                    className="cursor-pointer"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className={cn(buttonVariants({ variant: "ghost" }), "rounded-xl font-semibold")}
              >
                Login
              </Link>
              <Link
                href="/register"
                className={cn(buttonVariants(), "rounded-xl font-semibold shadow-xs")}
              >
                Register
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle mobile menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border lg:hidden"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-border bg-background px-4 pb-5 pt-3 lg:hidden">
          <form onSubmit={handleSearch} className="mb-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search pre-owned goods..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10 rounded-xl pl-9"
              />
            </div>
          </form>

          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${
                  pathname === link.href
                    ? "bg-secondary text-primary font-semibold"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 border-t border-border pt-4">
            {user ? (
              <div className="flex flex-col gap-1.5">
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-primary hover:bg-muted"
                >
                  Dashboard ({user.role})
                </Link>
                {user.role === "seller" && (
                  <Link
                    href="/dashboard/seller/listings"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm hover:bg-muted"
                  >
                    My Listings
                  </Link>
                )}
                <Link
                  href={ordersHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm hover:bg-muted"
                >
                  My Orders
                </Link>
                <Link
                  href={profileHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm hover:bg-muted"
                >
                  Profile Settings
                </Link>
                <Button
                  variant="destructive"
                  className="mt-2 w-full rounded-xl"
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(buttonVariants({ variant: "outline" }), "rounded-xl")}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(buttonVariants(), "rounded-xl")}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
