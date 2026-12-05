import React, { useState } from "react";
import { Loader2, MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { AddressFormDialog } from "@/components/address/AddressFormDialog";
import { RefreshButton } from "@/components/dashboard/RefreshButton";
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
  ApiAddress,
  useDeleteAddressMutation,
  useGetMyAddressesQuery,
  useSetDefaultAddressMutation,
} from "@/store/features/address/addressApi";
import { extractApiErrorMessage } from "@/store/features/auth/authApi";

const CustomerAddressesPage: React.FC = () => {
  const {
    data: addresses = [],
    isLoading,
    isFetching,
    refetch,
  } = useGetMyAddressesQuery();
  const [setDefaultAddress, { isLoading: isSettingDefault }] =
    useSetDefaultAddressMutation();
  const [deleteAddress, { isLoading: isDeleting }] =
    useDeleteAddressMutation();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<ApiAddress | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleSetDefault = async (addressId: string) => {
    setActionError(null);
    try {
      await setDefaultAddress(addressId).unwrap();
    } catch (err) {
      setActionError(
        extractApiErrorMessage(err, "Unable to set default address."),
      );
    }
  };

  const handleDelete = async (addressId: string) => {
    setActionError(null);
    try {
      await deleteAddress(addressId).unwrap();
    } catch (err) {
      setActionError(extractApiErrorMessage(err, "Unable to delete address."));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Saved Addresses
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage delivery destinations used for faster checkout across
            Bangladesh.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <RefreshButton
            onRefresh={refetch}
            isFetching={isFetching}
            title="Refresh addresses"
          />
          <Button
            type="button"
            onClick={() => {
              setEditingAddress(null);
              setDialogOpen(true);
            }}
            className="gap-1.5"
          >
            <Plus className="h-4 w-4" />
            Add Address
          </Button>
        </div>
      </div>

      {actionError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          {actionError}
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-border p-12 text-sm text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          Loading saved addresses...
        </div>
      ) : addresses.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-12 text-center">
            <MapPin className="h-10 w-10 text-primary" />
            <h2 className="mt-3 text-lg font-bold">No addresses saved yet</h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Save your home or office delivery address so checkout takes a
              single click.
            </p>
            <Button
              type="button"
              onClick={() => {
                setEditingAddress(null);
                setDialogOpen(true);
              }}
              className="mt-4 gap-1.5"
            >
              <Plus className="h-4 w-4" />
              Add First Address
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((addr) => (
            <Card
              key={addr.id}
              className={addr.isDefault ? "border-primary/60" : undefined}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{addr.label}</Badge>
                    {addr.isDefault && <Badge variant="success">Default</Badge>}
                  </div>
                  <div className="flex items-center gap-1">
                    {!addr.isDefault && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={isSettingDefault}
                        onClick={() => void handleSetDefault(addr.id)}
                        className="h-8 gap-1 text-xs"
                      >
                        <Star className="h-3.5 w-3.5" />
                        Set Default
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => {
                        setEditingAddress(addr);
                        setDialogOpen(true);
                      }}
                      className="h-8 w-8"
                      aria-label="Edit address"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      disabled={isDeleting}
                      onClick={() => void handleDelete(addr.id)}
                      className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      aria-label="Delete address"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <CardTitle className="pt-1 text-base">
                  {addr.fullName}
                </CardTitle>
                <CardDescription>{addr.phone}</CardDescription>
              </CardHeader>
              <CardContent className="text-xs leading-relaxed text-muted-foreground">
                <p className="text-foreground/90">{addr.addressLine}</p>
                <p>
                  {[addr.area, addr.upazila, addr.district, addr.division]
                    .filter(Boolean)
                    .join(", ")}
                  {addr.postalCode ? ` - ${addr.postalCode}` : ""}
                </p>
                <p>{addr.country}</p>
                {addr.landmark && (
                  <p className="mt-1 italic">Landmark: {addr.landmark}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AddressFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingAddress={editingAddress}
      />
    </div>
  );
};

export default CustomerAddressesPage;
