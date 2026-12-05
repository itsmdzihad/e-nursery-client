import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  AddressLabel,
  AddressPayload,
  ApiAddress,
  useCreateAddressMutation,
  useUpdateAddressMutation,
} from "@/store/features/address/addressApi";
import { extractApiErrorMessage } from "@/store/features/auth/authApi";

interface AddressFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingAddress?: ApiAddress | null;
  onSaved?: (address: ApiAddress) => void;
}

const emptyForm = (): AddressPayload => ({
  fullName: "",
  phone: "",
  country: "Bangladesh",
  division: "",
  district: "",
  upazila: "",
  area: "",
  postalCode: "",
  addressLine: "",
  landmark: "",
  label: "HOME",
  isDefault: false,
});

export const AddressFormDialog: React.FC<AddressFormDialogProps> = ({
  open,
  onOpenChange,
  editingAddress,
  onSaved,
}) => {
  const [createAddress, { isLoading: isCreating }] =
    useCreateAddressMutation();
  const [updateAddress, { isLoading: isUpdating }] =
    useUpdateAddressMutation();

  const [form, setForm] = useState<AddressPayload>(emptyForm());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingAddress) {
      setForm({
        fullName: editingAddress.fullName,
        phone: editingAddress.phone,
        country: editingAddress.country || "Bangladesh",
        division: editingAddress.division,
        district: editingAddress.district,
        upazila: editingAddress.upazila ?? "",
        area: editingAddress.area ?? "",
        postalCode: editingAddress.postalCode ?? "",
        addressLine: editingAddress.addressLine,
        landmark: editingAddress.landmark ?? "",
        label: editingAddress.label ?? "HOME",
        isDefault: Boolean(editingAddress.isDefault),
      });
    } else {
      setForm(emptyForm());
    }
    setError(null);
  }, [open, editingAddress]);

  const setField = <K extends keyof AddressPayload>(
    key: K,
    value: AddressPayload[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const isSaving = isCreating || isUpdating;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      !form.fullName.trim() ||
      !form.phone.trim() ||
      !form.division.trim() ||
      !form.district.trim() ||
      !form.addressLine.trim()
    ) {
      setError(
        "Full name, phone, division, district, and street address are required.",
      );
      return;
    }

    const payload: AddressPayload = {
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      country: form.country.trim() || "Bangladesh",
      division: form.division.trim(),
      district: form.district.trim(),
      upazila: form.upazila?.trim() || undefined,
      area: form.area?.trim() || undefined,
      postalCode: form.postalCode?.trim() || undefined,
      addressLine: form.addressLine.trim(),
      landmark: form.landmark?.trim() || undefined,
      label: form.label,
      isDefault: form.isDefault,
    };

    try {
      const saved = editingAddress
        ? await updateAddress({
            addressId: editingAddress.id,
            body: payload,
          }).unwrap()
        : await createAddress(payload).unwrap();
      onSaved?.(saved);
      onOpenChange(false);
    } catch (err) {
      setError(extractApiErrorMessage(err, "Unable to save delivery address."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingAddress ? "Edit Delivery Address" : "Add Delivery Address"}
          </DialogTitle>
          <DialogDescription>
            Save a delivery location for your plant orders and courier
            dispatches.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="addr-name">Recipient Name *</Label>
              <Input
                id="addr-name"
                value={form.fullName}
                onChange={(e) => setField("fullName", e.target.value)}
                placeholder="Md Zihad"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="addr-phone">Phone Number *</Label>
              <Input
                id="addr-phone"
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
                placeholder="017XXXXXXXX"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="addr-division">Division *</Label>
              <Input
                id="addr-division"
                value={form.division}
                onChange={(e) => setField("division", e.target.value)}
                placeholder="Dhaka"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="addr-district">District *</Label>
              <Input
                id="addr-district"
                value={form.district}
                onChange={(e) => setField("district", e.target.value)}
                placeholder="Dhaka"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="addr-upazila">Upazila / Thana</Label>
              <Input
                id="addr-upazila"
                value={form.upazila ?? ""}
                onChange={(e) => setField("upazila", e.target.value)}
                placeholder="Mirpur"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="addr-area">Area</Label>
              <Input
                id="addr-area"
                value={form.area ?? ""}
                onChange={(e) => setField("area", e.target.value)}
                placeholder="Section 10"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="addr-postal">Postal Code</Label>
              <Input
                id="addr-postal"
                value={form.postalCode ?? ""}
                onChange={(e) => setField("postalCode", e.target.value)}
                placeholder="1216"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Address Label</Label>
              <Select
                value={form.label ?? "HOME"}
                onValueChange={(val) => setField("label", val as AddressLabel)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="HOME">HOME</SelectItem>
                  <SelectItem value="OFFICE">OFFICE</SelectItem>
                  <SelectItem value="OTHER">OTHER</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="addr-line">Street / House Address *</Label>
            <Input
              id="addr-line"
              value={form.addressLine}
              onChange={(e) => setField("addressLine", e.target.value)}
              placeholder="House 12, Road 4, Block B"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="addr-landmark">Landmark (Optional)</Label>
              <Input
                id="addr-landmark"
                value={form.landmark ?? ""}
                onChange={(e) => setField("landmark", e.target.value)}
                placeholder="Near Botanical Gate"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="addr-country">Country</Label>
              <Input
                id="addr-country"
                value={form.country}
                onChange={(e) => setField("country", e.target.value)}
                placeholder="Bangladesh"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/35 px-3 py-2.5">
            <div>
              <p className="text-sm font-medium">Set as default address</p>
              <p className="text-xs text-muted-foreground">
                Pre-selected automatically during checkout
              </p>
            </div>
            <Switch
              checked={Boolean(form.isDefault)}
              onCheckedChange={(checked) => setField("isDefault", checked)}
            />
          </div>

          {error && (
            <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving} className="gap-2">
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingAddress ? "Save Address" : "Add Address"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
