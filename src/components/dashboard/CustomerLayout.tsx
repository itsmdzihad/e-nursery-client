import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  CreditCard,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  ShoppingBag,
  Sprout,
} from "lucide-react";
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

const CustomerSidebarBody: React.FC<{
  onNavigate?: () => void;
  onLogout: () => void;
}> = ({ onNavigate, onLogout }) => {
  const user = useAppSelector(selectCurrentUser);
  const displayName =
    user?.name?.trim() || user?.email?.split("@")[0] || "Customer";
  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="space-y-5">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary/45 p-3">
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt={displayName}
              className="h-10 w-10 shrink-0 rounded-full border border-border object-cover"
            />
          ) : (
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              {initials}
            </span>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="truncate text-sm font-bold text-foreground">
                {displayName}
              </p>
              <Badge variant="success" className="px-1.5 py-0 text-[10px]">
                <Sprout className="h-2.5 w-2.5" />
                Customer
              </Badge>
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {user?.email}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Customer Menu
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

      <div className="space-y-3">
        <Separator />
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
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(baseApi.util.resetApiState());
    setMobileOpen(false);
    navigate("/login", { replace: true });
  };

  return (
    <main className="bg-white text-[#13231c]">
      <section className="mx-auto max-w-[1400px] px-4 py-8 lg:px-6 lg:py-10">
        <div className="mb-4 flex items-center justify-between lg:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Menu className="h-4 w-4" />
                Customer Menu
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-5">
              <SheetHeader className="sr-only">
                <SheetTitle>Customer Navigation</SheetTitle>
              </SheetHeader>
              <CustomerSidebarBody
                onNavigate={() => setMobileOpen(false)}
                onLogout={handleLogout}
              />
            </SheetContent>
          </Sheet>
        </div>

        <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
          <aside className="hidden rounded-xl border border-border bg-card p-4 shadow-sm lg:block lg:self-start">
            <CustomerSidebarBody onLogout={handleLogout} />
          </aside>

          <div className="min-w-0">
            <Outlet />
          </div>
        </div>
      </section>
    </main>
  );
};

export default CustomerLayout;
