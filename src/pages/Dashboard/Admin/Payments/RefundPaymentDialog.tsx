import React, { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { useAdminCatalog } from "@/context/adminCatalogStore";
import { AdminPayment } from "@/types/dashboard";

interface RefundPaymentDialogProps {
  payment: AdminPayment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const RefundPaymentDialog: React.FC<RefundPaymentDialogProps> = ({
  payment,
  open,
  onOpenChange,
}) => {
  const { refundPayment } = useAdminCatalog();
  const [amount, setAmount] = useState(0);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && payment) {
      setAmount(payment.amount);
      setReason("");
      setError(null);
    }
  }, [open, payment]);

  if (!payment) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0 || amount > payment.amount) {
      setError(
        `Refund amount must be between ৳1 and ৳${payment.amount.toLocaleString()}.`,
      );
      return;
    }
    if (!reason.trim()) {
      setError("Please provide a short reason for this refund.");
      return;
    }
    refundPayment(payment.id, amount, reason);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RotateCcw className="h-4 w-4 text-primary" />
            Issue Refund
          </DialogTitle>
          <DialogDescription>
            Refund transaction{" "}
            <span className="font-mono font-semibold text-foreground">
              {payment.transactionId}
            </span>{" "}
            for {payment.orderNumber}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="refund-amount">
              Refund Amount (Max ৳{payment.amount.toLocaleString()})
            </Label>
            <Input
              id="refund-amount"
              type="number"
              min={1}
              max={payment.amount}
              value={amount || ""}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="h-10 text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="refund-reason">Reason *</Label>
            <Textarea
              id="refund-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Stock damaged in transit / customer cancelled"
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
            >
              Cancel
            </Button>
            <Button type="submit" variant="destructive">
              Process Refund
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
