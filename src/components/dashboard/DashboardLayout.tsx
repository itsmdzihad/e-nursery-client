import React, { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  CreditCard,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  Settings,
  ShoppingBag,
  Sprout,
  Store,
  Sun,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { useTheme } from "@/components/theme/ThemeProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { AdminCatalogProvider } from "@/context/AdminCatalogContext";
import { cn } from "@/lib/utils";
import { baseApi } from "@/store/api/baseApi";
import { useGetMyProfileQuery } from "@/store/features/auth/authApi";
import { logout, selectCurrentUser } from "@/store/features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

type NavItem = {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  end?: boolean;
};

const adminNavItems: NavItem[] = [
  {
    label: "Overview",
    to: "/dashboard/admin",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Categories",
    to: "/dashboard/admin/categories",
    icon: FolderTree,
  },
  {
    label: "Products",
    to: "/dashboard/admin/products",
    icon: Package,
  },
  {
    label: "Orders",
    to: "/dashboard/admin/orders",
    icon: ShoppingBag,
  },
  {
    label: "Payments",
    to: "/dashboard/admin/payments",
    icon: CreditCard,
  },
  {
    label: "Users",
    to: "/dashboard/admin/users",
    icon: Users,
  },
];

const SidebarContent: React.FC<{
  onNavigate?: () => void;
  onLogout: () => void;
}> = ({ onNavigate, onLogout }) => {
  const authUser = useAppSelector(selectCurrentUser);
  const { data: profileRes } = useGetMyProfileQuery(undefined, {
    skip: !authUser,
  });
  const liveUser = profileRes?.data ?? authUser;
  const displayName =
    liveUser?.name?.trim() ||
    liveUser?.email?.split("@")[0] ||
    "Admin";
  const displayEmail = liveUser?.email || "Profile & Settings";
  const displayAvatar = liveUser?.avatar || "";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-full flex-col justify-between bg-card px-4 py-5 text-card-foreground">
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-2 px-1">
          <Link to="/" onClick={onNavigate} className="flex items-center">
            <BrandLogo variant="compact" />
          </Link>
          <Badge variant="success" className="shrink-0">
            <Sprout className="h-3 w-3" />
            Admin
          </Badge>
        </div>

        <div className="space-y-2">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Admin Management
          </p>
          <nav className="grid gap-1.5">
            {adminNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      "group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-foreground/80 hover:bg-secondary hover:text-foreground",
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3">
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            isActive ? "text-primary-foreground" : "text-primary",
                          )}
                        />
                        <span>{item.label}</span>
                      </span>
                      {item.badge && (
                        <Badge
                          variant={isActive ? "secondary" : "outline"}
                          className="px-2 py-0 text-[10px]"
                        >
                          {item.badge}
                        </Badge>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="space-y-3 pt-4">
        <Separator />
        <NavLink
          to="/dashboard/admin/profile"
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "flex items-center justify-between gap-3 rounded-xl border p-3 transition-all",
              isActive
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "border-border bg-secondary/45 text-foreground hover:border-primary/40 hover:bg-secondary",
            )
          }
        >
          {({ isActive }) => (
            <>
              <div className="flex min-w-0 items-center gap-3">
                {displayAvatar ? (
                  <img
                    src={displayAvatar}
                    alt={displayName}
                    className="h-9 w-9 shrink-0 rounded-full border border-border object-cover"
                  />
                ) : (
                  <span
                    className={cn(
                      "grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold",
                      isActive
                        ? "bg-primary-foreground text-primary"
                        : "bg-primary text-primary-foreground",
                    )}
                  >
                    {initials}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {displayName}
                  </p>
                  <p
                    className={cn(
                      "truncate text-xs",
                      isActive
                        ? "text-primary-foreground/80"
                        : "text-muted-foreground",
                    )}
                  >
                    {displayEmail}
                  </p>
                </div>
              </div>
              <Settings
                className={cn(
                  "h-4 w-4 shrink-0",
                  isActive
                    ? "text-primary-foreground"
                    : "text-muted-foreground",
                )}
              />
            </>
          )}
        </NavLink>
        <Button asChild variant="outline" className="w-full justify-start gap-2">
          <Link to="/" onClick={onNavigate}>
            <Store className="h-4 w-4" />
            Back to Storefront
          </Link>
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={onLogout}
          className="w-full justify-start gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );
};

const AdminHeaderProfileButton: React.FC = () => {
  const authUser = useAppSelector(selectCurrentUser);
  const { data: profileRes } = useGetMyProfileQuery(undefined, {
    skip: !authUser,
  });
  const liveUser = profileRes?.data ?? authUser;
  const displayName =
    liveUser?.name?.trim() ||
    liveUser?.email?.split("@")[0] ||
    "Admin";
  const displayAvatar = liveUser?.avatar || "";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Link
      to="/dashboard/admin/profile"
      className="hidden items-center gap-2 rounded-full border border-border bg-secondary/50 py-1 pl-1 pr-3 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-secondary sm:inline-flex"
      title="Admin Profile & Settings"
    >
      {displayAvatar ? (
        <img
          src={displayAvatar}
          alt={displayName}
          className="h-7 w-7 rounded-full object-cover"
        />
      ) : (
        <span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
          {initials}
        </span>
      )}
      <span>{displayName}</span>
    </Link>
  );
};

const DashboardLayout: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(baseApi.util.resetApiState());
    navigate("/login", { replace: true });
  };

  const pageTitle = (() => {
    if (location.pathname.includes("/categories")) return "Categories";
    if (location.pathname.includes("/products")) return "Products";
    if (location.pathname.includes("/orders")) return "Orders";
    if (location.pathname.includes("/payments")) return "Payments";
    if (location.pathname.includes("/users")) return "Users";
    if (location.pathname.includes("/profile")) return "Profile & Settings";
    if (location.pathname.includes("/customer")) return "Customer Dashboard";
    return "Admin Overview";
  })();

  return (
    <AdminCatalogProvider>
      <div className="min-h-screen bg-background text-foreground">
        <div className="flex min-h-screen">
          <aside className="hidden w-72 shrink-0 border-r border-border lg:block">
            <div className="sticky top-0 h-screen overflow-y-auto">
              <SidebarContent onLogout={handleLogout} />
            </div>
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur-md">
              <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-3">
                  <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                    <SheetTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        className="lg:hidden"
                        aria-label="Open dashboard menu"
                      >
                        <Menu className="h-5 w-5" />
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-72 p-0">
                      <SheetHeader className="sr-only">
                        <SheetTitle>Admin Navigation</SheetTitle>
                      </SheetHeader>
                      <SidebarContent
                        onNavigate={() => setMobileOpen(false)}
                        onLogout={handleLogout}
                      />
                    </SheetContent>
                  </Sheet>

                  <div className="flex items-center gap-2.5">
                    <span className="hidden h-2.5 w-2.5 rounded-full bg-[#49d33f] sm:inline-block" />
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="text-muted-foreground">Admin</span>
                      <span className="text-muted-foreground">/</span>
                      <span className="font-semibold text-foreground">
                        {pageTitle}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <AdminHeaderProfileButton />

                  <Button
                    variant="outline"
                    size="icon"
                    onClick={toggleTheme}
                    aria-label={
                      theme === "dark"
                        ? "Switch to light theme"
                        : "Switch to dark theme"
                    }
                    title={
                      theme === "dark"
                        ? "Switch to light theme"
                        : "Switch to dark theme"
                    }
                  >
                    {theme === "dark" ? (
                      <Sun className="h-4 w-4" />
                    ) : (
                      <Moon className="h-4 w-4" />
                    )}
                  </Button>

                  <Button asChild size="sm" className="hidden sm:inline-flex">
                    <Link to="/">
                      <Store className="mr-1.5 h-4 w-4" />
                      Storefront
                    </Link>
                  </Button>
                </div>
              </div>
            </header>

            <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </AdminCatalogProvider>
  );
};

export default DashboardLayout;
