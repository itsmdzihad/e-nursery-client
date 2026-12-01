import React, { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  CreditCard,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Moon,
  ShoppingBag,
  Sprout,
  Store,
  Sun,
  UserRound,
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
import { cn } from "@/lib/utils";
import { baseApi } from "@/store/api/baseApi";
import { logout, selectCurrentUser } from "@/store/features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

const customerNavItems = [
  {
    label: "Overview",
    to: "/dashboard/customer",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "My Orders",
    to: "/dashboard/customer/orders",
    icon: ShoppingBag,
    badge: "Demo",
  },
  {
    label: "Addresses",
    to: "/dashboard/customer/addresses",
    icon: MapPin,
    badge: "Demo",
  },
  {
    label: "Payments",
    to: "/dashboard/customer/payments",
    icon: CreditCard,
    badge: "Demo",
  },
];

const CustomerSidebar: React.FC<{
  onNavigate?: () => void;
  onLogout: () => void;
}> = ({ onNavigate, onLogout }) => {
  const user = useAppSelector(selectCurrentUser);
  const initials = (user?.name || "C")
    .split(" ")
    .map((p) => p[0])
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
          <Badge variant="secondary" className="shrink-0">
            <Sprout className="h-3 w-3 text-primary" />
            Customer
          </Badge>
        </div>

        <div className="space-y-2">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Customer Portal
          </p>
          <nav className="grid gap-1.5">
            {customerNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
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
                            isActive
                              ? "text-primary-foreground"
                              : "text-primary",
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
        <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary/45 p-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {user?.name || "Customer"}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user?.email}
            </p>
          </div>
        </div>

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

const CustomerLayout: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector(selectCurrentUser);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(baseApi.util.resetApiState());
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 shrink-0 border-r border-border lg:block">
          <div className="sticky top-0 h-screen overflow-y-auto">
            <CustomerSidebar onLogout={handleLogout} />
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
                      aria-label="Open customer menu"
                    >
                      <Menu className="h-5 w-5" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-72 p-0">
                    <SheetHeader className="sr-only">
                      <SheetTitle>Customer Navigation</SheetTitle>
                    </SheetHeader>
                    <CustomerSidebar
                      onNavigate={() => setMobileOpen(false)}
                      onLogout={handleLogout}
                    />
                  </SheetContent>
                </Sheet>

                <div className="flex items-center gap-2 text-sm">
                  <span className="hidden h-2.5 w-2.5 rounded-full bg-[#49d33f] sm:inline-block" />
                  <span className="text-muted-foreground">Customer</span>
                  <span className="text-muted-foreground">/</span>
                  <span className="font-semibold text-foreground">
                    Demo Dashboard
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Badge variant="secondary" className="hidden sm:inline-flex">
                  <UserRound className="mr-1 h-3.5 w-3.5 text-primary" />
                  {user?.name || "Customer"}
                </Badge>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={toggleTheme}
                  aria-label={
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

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="hidden gap-1.5 sm:inline-flex"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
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
  );
};

export default CustomerLayout;
