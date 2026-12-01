import React, { useState } from "react";
import { Mail, ShieldCheck, UserRound } from "lucide-react";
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
import { extractApiErrorMessage } from "@/store/features/auth/authApi";
import { AuthRole, AuthUser } from "@/store/features/auth/authSlice";
import {
  useGetUserByIdQuery,
  useUpdateUserRoleMutation,
  useUpdateUserVerificationMutation,
} from "@/store/features/user/userApi";

interface UserInspectorSheetProps {
  user: AuthUser | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (user: AuthUser) => void;
}

export const UserInspectorSheet: React.FC<UserInspectorSheetProps> = ({
  user,
  open,
  onOpenChange,
  onEdit,
}) => {
  const { data: freshUser } = useGetUserByIdQuery(user?.id ?? "", {
    skip: !open || !user?.id,
  });
  const [updateUserRole, { isLoading: isUpdatingRole }] =
    useUpdateUserRoleMutation();
  const [updateUserVerification, { isLoading: isUpdatingVerified }] =
    useUpdateUserVerificationMutation();
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;

  const liveUser = freshUser ?? user;
  const displayName =
    liveUser.name?.trim() || liveUser.email.split("@")[0] || "User";

  const handleRoleChange = async (role: AuthRole) => {
    setError(null);
    try {
      await updateUserRole({ userId: liveUser.id, role }).unwrap();
    } catch (err) {
      setError(extractApiErrorMessage(err, "Failed to update role."));
    }
  };

  const handleVerificationChange = async (isVerified: boolean) => {
    setError(null);
    try {
      await updateUserVerification({ userId: liveUser.id, isVerified }).unwrap();
    } catch (err) {
      setError(extractApiErrorMessage(err, "Failed to update verification."));
    }
  };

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
          <SheetTitle className="pt-1 text-xl">{displayName}</SheetTitle>
          <SheetDescription className="font-mono text-xs">
            ID: {liveUser.id}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-5 space-y-5">
          {liveUser.avatar && (
            <div className="flex justify-center">
              <img
                src={liveUser.avatar}
                alt={displayName}
                className="h-20 w-20 rounded-full border-2 border-primary/40 object-cover"
              />
            </div>
          )}

          <div className="space-y-2.5 rounded-xl border border-border bg-card p-4 text-sm">
            <div className="flex items-center gap-2.5 text-foreground">
              <Mail className="h-4 w-4 text-primary" />
              <span>{liveUser.email}</span>
            </div>
            {liveUser.createdAt && (
              <p className="text-xs text-muted-foreground">
                Joined {new Date(liveUser.createdAt).toLocaleDateString()}
              </p>
            )}
          </div>

          {error && (
            <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
              {error}
            </p>
          )}

          <Separator />

          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs">Account Role</Label>
              <Select
                value={liveUser.role}
                disabled={isUpdatingRole}
                onValueChange={(val) => void handleRoleChange(val as AuthRole)}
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
                  Toggle account email verification
                </p>
              </div>
              <Switch
                checked={liveUser.isVerified}
                disabled={isUpdatingVerified}
                onCheckedChange={(checked) =>
                  void handleVerificationChange(checked)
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
