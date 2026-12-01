import React from "react";
import { Mail, Phone, ShieldCheck, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { useAdminCatalog } from "@/context/adminCatalogStore";
import { AdminUser, UserRole } from "@/types/dashboard";

interface UserInspectorSheetProps {
  user: AdminUser | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (user: AdminUser) => void;
}

export const UserInspectorSheet: React.FC<UserInspectorSheetProps> = ({
  user,
  open,
  onOpenChange,
  onEdit,
}) => {
  const { users, updateUserRole, updateUserVerification } = useAdminCatalog();

  if (!user) return null;

  const liveUser = users.find((u) => u.id === user.id) ?? user;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader className="text-left">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <Badge
              variant={liveUser.role === "ADMIN" ? "default" : "secondary"}
            >
              {liveUser.role === "ADMIN" ? (
                <ShieldCheck className="h-3 w-3" />
              ) : (
                <UserRound className="h-3 w-3" />
              )}
              {liveUser.role}
            </Badge>
            <Badge variant={liveUser.isVerified ? "success" : "warning"}>
              {liveUser.isVerified ? "Verified" : "Unverified"}
            </Badge>
          </div>
          <SheetTitle className="pt-1 text-xl">{liveUser.name}</SheetTitle>
          <SheetDescription className="font-mono text-xs">
            ID: {liveUser.id}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-5 space-y-5">
          <div className="space-y-2.5 rounded-xl border border-border bg-card p-4 text-sm">
            <div className="flex items-center gap-2.5 text-foreground">
              <Mail className="h-4 w-4 text-primary" />
              <span>{liveUser.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-foreground">
              <Phone className="h-4 w-4 text-primary" />
              <span>{liveUser.phone || "No phone set"}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-secondary/40 p-3.5">
              <p className="text-xs text-muted-foreground">Orders Placed</p>
              <p className="mt-1 text-2xl font-bold">{liveUser.ordersCount}</p>
            </div>
            <div className="rounded-xl border border-border bg-secondary/40 p-3.5">
              <p className="text-xs text-muted-foreground">Total Spent</p>
              <p className="mt-1 text-2xl font-bold text-primary">
                ৳{liveUser.totalSpent.toLocaleString()}
              </p>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs">Account Role</Label>
              <Select
                value={liveUser.role}
                onValueChange={(val) =>
                  updateUserRole(liveUser.id, val as UserRole)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CUSTOMER">CUSTOMER</SelectItem>
                  <SelectItem value="ADMIN">ADMIN</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 px-4 py-3">
              <div>
                <p className="text-sm font-medium">Verification Status</p>
                <p className="text-xs text-muted-foreground">
                  Toggle account verification
                </p>
              </div>
              <Switch
                checked={liveUser.isVerified}
                onCheckedChange={(checked) =>
                  updateUserVerification(liveUser.id, checked)
                }
                className="border border-border data-[state=checked]:bg-primary data-[state=unchecked]:bg-muted"
              />
            </div>
          </div>

          <Button
            type="button"
            className="w-full"
            onClick={() => {
              onOpenChange(false);
              onEdit(liveUser);
            }}
          >
            Edit Full Profile
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};
