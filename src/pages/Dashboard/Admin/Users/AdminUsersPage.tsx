import React, { useState } from "react";
import {
  Eye,
  Loader2,
  Pencil,
  Search,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react";
import { RefreshButton } from "@/components/dashboard/RefreshButton";
import { PaginationBar } from "@/components/shared/PaginationBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { extractApiErrorMessage } from "@/store/features/auth/authApi";
import { AuthRole, AuthUser } from "@/store/features/auth/authSlice";
import {
  useDeleteUserMutation,
  useGetAllUsersQuery,
  useUpdateUserRoleMutation,
  useUpdateUserVerificationMutation,
} from "@/store/features/user/userApi";
import { UserEditDialog } from "./UserEditDialog";
import { UserInspectorSheet } from "./UserInspectorSheet";

type VerificationFilter = "ALL" | "VERIFIED" | "UNVERIFIED";

const AdminUsersPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | AuthRole>("ALL");
  const [verifiedFilter, setVerifiedFilter] =
    useState<VerificationFilter>("ALL");

  const [inspectTarget, setInspectTarget] = useState<AuthUser | null>(null);
  const [editTarget, setEditTarget] = useState<AuthUser | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AuthUser | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const {
    data: usersRes,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetAllUsersQuery({
    page,
    limit: 10,
    search: search.trim() || undefined,
    role: roleFilter === "ALL" ? undefined : roleFilter,
    isVerified:
      verifiedFilter === "ALL"
        ? undefined
        : verifiedFilter === "VERIFIED",
  });

  const [updateUserRole] = useUpdateUserRoleMutation();
  const [updateUserVerification] = useUpdateUserVerificationMutation();
  const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation();

  const users = usersRes?.data ?? [];
  const meta = usersRes?.meta ?? { page: 1, limit: 10, total: 0, totalPage: 1 };

  const verifiedCount = users.filter((u) => u.isVerified).length;
  const adminCount = users.filter((u) => u.role === "ADMIN").length;
  const customerCount = users.filter((u) => u.role === "CUSTOMER").length;

  const handleRoleUpdate = async (userId: string, role: AuthRole) => {
    setMutationError(null);
    try {
      await updateUserRole({ userId, role }).unwrap();
    } catch (err) {
      setMutationError(
        extractApiErrorMessage(err, "Failed to update user role."),
      );
    }
  };

  const handleVerificationUpdate = async (
    userId: string,
    isVerified: boolean,
  ) => {
    setMutationError(null);
    try {
      await updateUserVerification({ userId, isVerified }).unwrap();
    } catch (err) {
      setMutationError(
        extractApiErrorMessage(err, "Failed to update user verification."),
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    try {
      await deleteUser(deleteTarget.id).unwrap();
      if (inspectTarget?.id === deleteTarget.id) {
        setInspectTarget(null);
      }
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(extractApiErrorMessage(err, "Failed to delete user."));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            User Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage live customer and admin accounts, search by name or email,
            assign roles, and toggle verification.
          </p>
        </div>

        <RefreshButton
          onRefresh={refetch}
          isFetching={isFetching}
          title="Refresh users"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Users</CardDescription>
            <CardTitle className="text-3xl">{meta.total}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Matching current filters
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Verified (Page)</CardDescription>
            <CardTitle className="text-3xl">{verifiedCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            OTP-verified emails
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Admins (Page)</CardDescription>
            <CardTitle className="text-3xl">{adminCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Store managers with admin role
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Customers (Page)</CardDescription>
            <CardTitle className="text-3xl">{customerCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Active buyer accounts
          </CardContent>
        </Card>
      </div>

      {(isError || mutationError) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <span>
            {mutationError ||
              extractApiErrorMessage(
                error,
                "Could not load users from backend.",
              )}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setMutationError(null);
              void refetch();
            }}
          >
            Refresh
          </Button>
        </div>
      )}

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setPage(1);
                  setSearch(e.target.value);
                }}
                placeholder="Search by name or email..."
                className="h-10 pl-9 text-sm placeholder:text-muted-foreground"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Select
                value={roleFilter}
                onValueChange={(val) => {
                  setPage(1);
                  setRoleFilter(val as "ALL" | AuthRole);
                }}
              >
                <SelectTrigger className="w-full sm:w-44">
                  <SelectValue placeholder="Filter role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Roles</SelectItem>
                  <SelectItem value="ADMIN">ADMIN</SelectItem>
                  <SelectItem value="CUSTOMER">CUSTOMER</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={verifiedFilter}
                onValueChange={(val) => {
                  setPage(1);
                  setVerifiedFilter(val as VerificationFilter);
                }}
              >
                <SelectTrigger className="w-full sm:w-44">
                  <SelectValue placeholder="Verification" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Verification</SelectItem>
                  <SelectItem value="VERIFIED">Verified</SelectItem>
                  <SelectItem value="UNVERIFIED">Unverified</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {isLoading || isFetching ? (
            <div className="space-y-3 rounded-xl border border-border p-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={`user-skel-${idx}`}
                  className="grid grid-cols-5 items-center gap-3 py-2"
                >
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-3 w-40" />
                    </div>
                  </div>
                  <Skeleton className="h-7 w-28" />
                  <Skeleton className="h-6 w-24" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="ml-auto h-8 w-24" />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Verified</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="py-10 text-center text-muted-foreground"
                      >
                        No users found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    users.map((user) => {
                      const displayName =
                        user.name?.trim() || user.email.split("@")[0];
                      const initials = displayName
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase();

                      return (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              {user.avatar ? (
                                <img
                                  src={user.avatar}
                                  alt={displayName}
                                  className="h-10 w-10 shrink-0 rounded-full border border-border object-cover"
                                />
                              ) : (
                                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border bg-secondary text-sm font-bold text-primary">
                                  {initials}
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="font-semibold text-foreground">
                                  {displayName}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {user.email}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Badge
                                variant={
                                  user.role === "ADMIN" ? "default" : "secondary"
                                }
                              >
                                {user.role === "ADMIN" ? (
                                  <ShieldCheck className="h-3 w-3" />
                                ) : (
                                  <UserRound className="h-3 w-3" />
                                )}
                                {user.role}
                              </Badge>
                              <Select
                                value={user.role}
                                onValueChange={(val) =>
                                  void handleRoleUpdate(
                                    user.id,
                                    val as AuthRole,
                                  )
                                }
                              >
                                <SelectTrigger className="h-7 w-28 text-[11px]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="CUSTOMER">
                                    CUSTOMER
                                  </SelectItem>
                                  <SelectItem value="ADMIN">ADMIN</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={user.isVerified}
                                onCheckedChange={(checked) =>
                                  void handleVerificationUpdate(
                                    user.id,
                                    checked,
                                  )
                                }
                                aria-label={`Toggle verification for ${displayName}`}
                                className="h-5 w-9 border border-border data-[state=checked]:bg-primary data-[state=unchecked]:bg-muted"
                              />
                              <span className="text-xs text-muted-foreground">
                                {user.isVerified ? "Verified" : "Unverified"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {user.createdAt
                              ? new Date(user.createdAt).toLocaleDateString()
                              : "—"}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => setInspectTarget(user)}
                                title="Inspect user"
                                className="h-8 w-8"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => setEditTarget(user)}
                                title="Edit user"
                                className="h-8 w-8"
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setDeleteError(null);
                                  setDeleteTarget(user);
                                }}
                                title="Delete user"
                                className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          )}

          <PaginationBar
            page={meta.page}
            totalPages={meta.totalPage}
            totalItems={meta.total}
            isFetching={isFetching}
            onPageChange={setPage}
          />
        </CardContent>
      </Card>

      <UserInspectorSheet
        user={inspectTarget}
        open={Boolean(inspectTarget)}
        onOpenChange={(open) => !open && setInspectTarget(null)}
        onEdit={(u) => setEditTarget(u)}
      />

      <UserEditDialog
        user={editTarget}
        open={Boolean(editTarget)}
        onOpenChange={(open) => !open && setEditTarget(null)}
      />

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
            <DialogDescription>
              Remove{" "}
              <span className="font-semibold text-foreground">
                {deleteTarget?.name || deleteTarget?.email}
              </span>{" "}
              ({deleteTarget?.email}) from the database?
            </DialogDescription>
          </DialogHeader>

          {deleteError && (
            <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
              {deleteError}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDeleteTarget(null);
                setDeleteError(null);
              }}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="gap-2"
            >
              {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminUsersPage;
