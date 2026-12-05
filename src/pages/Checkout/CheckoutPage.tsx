import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { AddressFormDialog } from "@/components/address/AddressFormDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/hooks/useCart";
import {
  ApiAddress,
  useGetMyAddressesQuery,
  useSetDefaultAddressMutation,
} from "@/store/features/address/addressApi";
import { extractApiErrorMessage } from "@/store/features/auth/authApi";
import {
  selectCurrentUser,
  selectIsAuthenticated,
} from "@/store/features/auth/authSlice";
import { selectGuestCartItems } from "@/store/features/cart/cartSlice";
import { useCreateOrderMutation } from "@/store/features/order/orderApi";
import {
  useCreatePaymentMutation,
  useProcessPaymentMutation,
} from "@/store/features/payment/paymentApi";
import { useAppSelector } from "@/store/hooks";

const DELIVERY_FEE = 60;

const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const currentUser = useAppSelector(selectCurrentUser);
  const guestItems = useAppSelector(selectGuestCartItems);
  const isCustomer = Boolean(
    isAuthenticated && currentUser?.role === "CUSTOMER",
  );

  const { items, totalItems, subtotal, isLoading: loadingCart } = useCart();

  const {
    data: addresses = [],
    isLoading: loadingAddresses,
    isError: addressesError,
  } = useGetMyAddressesQuery(undefined, { skip: !isCustomer });

  const [setDefaultAddress] = useSetDefaultAddressMutation();
  const [createOrder, { isLoading: isCreatingOrder }] =
    useCreateOrderMutation();
  const [createPayment, { isLoading: isCreatingPayment }] =
    useCreatePaymentMutation();
  const [processPayment, { isLoading: isProcessingPayment }] =
    useProcessPaymentMutation();

  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"ONLINE" | "COD">(
    "ONLINE",
  );
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<ApiAddress | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmittingFlow, setIsSubmittingFlow] = useState(false);
  const [pendingRetryOrder, setPendingRetryOrder] = useState<{
    orderId: string;
    paymentId?: string;
  } | null>(null);

  useEffect(() => {
    if (addresses.length === 0) {
      setSelectedAddressId("");
      return;
    }
    const stillExists = addresses.some((a) => a.id === selectedAddressId);
    if (!stillExists) {
      const def = addresses.find((a) => a.isDefault) ?? addresses[0];
      setSelectedAddressId(def.id);
    }
  }, [addresses, selectedAddressId]);

  const isPlacing =
    isSubmittingFlow ||
    isCreatingOrder ||
    isCreatingPayment ||
    isProcessingPayment;
  const total = subtotal + (items.length > 0 ? DELIVERY_FEE : 0);

  if (!isAuthenticated) {
    return (
      <main className="bg-white text-[#13231c]">
        <section className="mx-auto max-w-[900px] px-4 py-16">
          <Card className="border-border">
            <CardHeader className="text-center">
              <div className="mx-auto grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
                <Lock className="size-6" />
              </div>
              <CardTitle className="pt-2 text-2xl">
                Sign in to Complete Checkout
              </CardTitle>
              <CardDescription>
                Your basket ({guestItems.length} variant(s)) is saved and will
                sync to your account automatically once you sign in.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap justify-center gap-3 pb-8">
              <Button
                type="button"
                onClick={() =>
                  navigate("/login", {
                    state: {
                      from: "/checkout",
                      notice: "Sign in as a customer to place your order.",
                    },
                  })
                }
                className="gap-2"
              >
                Sign In &amp; Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="outline" asChild>
                <Link to="/shopping-cart">Back to Basket</Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </main>
    );
  }

  if (!isCustomer) {
    return (
      <main className="bg-white text-[#13231c]">
        <section className="mx-auto max-w-[900px] px-4 py-16">
          <Card>
            <CardHeader className="text-center">
              <CardTitle>Customer Account Required</CardTitle>
              <CardDescription>
                You are currently signed in as {currentUser?.role}. Customer
                checkout endpoints require a Customer account.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center gap-3">
              <Button asChild variant="outline">
                <Link to="/dashboard/admin">Go to Admin Dashboard</Link>
              </Button>
              <Button asChild>
                <Link to="/products">Browse Storefront</Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </main>
    );
  }

  const handleRetryGateway = async () => {
    if (!pendingRetryOrder) return;
    setSubmitError(null);
    setIsSubmittingFlow(true);
    try {
      const payment = pendingRetryOrder.paymentId
        ? { id: pendingRetryOrder.paymentId }
        : await createPayment(pendingRetryOrder.orderId).unwrap();
      const session = await processPayment(payment.id).unwrap();
      if (!session?.url) {
        throw new Error("Payment gateway URL was not returned by server.");
      }
      window.location.assign(session.url);
    } catch (err) {
      setIsSubmittingFlow(false);
      setSubmitError(
        extractApiErrorMessage(err, "Unable to initiate online payment."),
      );
    }
  };

  const handlePlaceOrder = async () => {
    setSubmitError(null);
    if (!selectedAddressId) {
      setSubmitError("Please select or add a delivery address.");
      return;
    }
    if (items.length === 0) {
      setSubmitError("Your basket is empty.");
      return;
    }

    setIsSubmittingFlow(true);
    let createdOrderId = "";
    let createdPaymentId = "";

    try {
      const order = await createOrder({
        addressId: selectedAddressId,
        paymentMethod,
      }).unwrap();
      createdOrderId = order.id;

      const payment = await createPayment(order.id).unwrap();
      createdPaymentId = payment.id;

      if (paymentMethod === "COD") {
        navigate(
          `/payment/success?mode=cod&order_id=${encodeURIComponent(order.id)}&payment_id=${encodeURIComponent(payment.id)}`,
          { replace: true },
        );
        return;
      }

      const session = await processPayment(payment.id).unwrap();
      if (!session?.url) {
        throw new Error("SSLCommerz gateway URL was missing in response.");
      }
      window.location.assign(session.url);
    } catch (err) {
      setIsSubmittingFlow(false);
      if (createdOrderId) {
        setPendingRetryOrder({
          orderId: createdOrderId,
          paymentId: createdPaymentId || undefined,
        });
      }
      setSubmitError(
        extractApiErrorMessage(
          err,
          "Could not complete order placement. Please try again.",
        ),
      );
    }
  };

  return (
    <main className="bg-white text-[#13231c]">
      <section className="mx-auto max-w-[1400px] px-4 py-12 lg:py-16">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Checkout
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Choose your delivery address and payment method to complete your
              order.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/shopping-cart">Edit Basket</Link>
          </Button>
        </div>

        {isPlacing ? (
          <Card className="border-primary/40 bg-primary/5">
            <CardContent className="flex flex-col items-center justify-center gap-4 py-16 text-center">
              <div className="grid size-14 place-items-center rounded-full bg-primary/15 text-primary">
                <Loader2 className="size-7 animate-spin" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-bold">
                  {paymentMethod === "ONLINE"
                    ? "Placing Order & Connecting to SSLCommerz..."
                    : "Confirming Your Order..."}
                </h2>
                <p className="max-w-md text-sm text-muted-foreground">
                  Please wait while we finalize your order and redirect you
                  cleanly. Do not close or refresh this window.
                </p>
              </div>
              <div className="mt-2 w-full max-w-sm space-y-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-4/5 mx-auto" />
              </div>
            </CardContent>
          </Card>
        ) : pendingRetryOrder ? (
          <Card className="border-amber-500/40 bg-amber-500/5">
            <CardHeader>
              <CardTitle>Order Created — Payment Needs Completion</CardTitle>
              <CardDescription>
                Order <span className="font-mono">{pendingRetryOrder.orderId}</span>{" "}
                was created successfully, but starting the SSLCommerz session
                failed.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {submitError && (
                <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                  {submitError}
                </p>
              )}
              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  disabled={isPlacing}
                  onClick={() => void handleRetryGateway()}
                  className="gap-2"
                >
                  {isPlacing && <Loader2 className="h-4 w-4 animate-spin" />}
                  Retry Online Payment
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/dashboard/customer/orders">Go to My Orders</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : loadingCart || guestItems.length > 0 ? (
          <div className="grid gap-6 lg:grid-cols-[1.45fr_0.95fr]">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-44" />
                  <Skeleton className="h-4 w-64" />
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  <Skeleton className="h-32 w-full rounded-xl" />
                  <Skeleton className="h-32 w-full rounded-xl" />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-40" />
                  <Skeleton className="h-4 w-72" />
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  <Skeleton className="h-24 w-full rounded-xl" />
                  <Skeleton className="h-24 w-full rounded-xl" />
                </CardContent>
              </Card>
            </div>
            <Card className="h-fit">
              <CardHeader>
                <Skeleton className="h-6 w-36" />
                <Skeleton className="h-4 w-48" />
              </CardHeader>
              <CardContent className="space-y-3">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-11 w-full" />
              </CardContent>
            </Card>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border p-14 text-center">
            <ShoppingBag className="size-10 text-primary" />
            <h2 className="mt-3 text-xl font-bold">No items to check out</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Add plants to your basket before proceeding to checkout.
            </p>
            <Button asChild className="mt-5">
              <Link to="/products">Browse Trees &amp; Shrubs</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.45fr_0.95fr]">
            <div className="space-y-6">
              {/* Delivery Address */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-3">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <MapPin className="h-5 w-5 text-primary" />
                      Delivery Address
                    </CardTitle>
                    <CardDescription>
                      Select where your live nursery order will be shipped
                    </CardDescription>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingAddress(null);
                      setAddressDialogOpen(true);
                    }}
                    className="gap-1.5"
                  >
                    <Plus className="h-4 w-4" />
                    Add Address
                  </Button>
                </CardHeader>
                <CardContent>
                  {loadingAddresses ? (
                    <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      Loading saved addresses...
                    </div>
                  ) : addressesError ? (
                    <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                      Could not load saved addresses. Add a new address to
                      continue.
                    </p>
                  ) : addresses.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border p-6 text-center">
                      <p className="text-sm font-medium">
                        No delivery addresses saved yet.
                      </p>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                          setEditingAddress(null);
                          setAddressDialogOpen(true);
                        }}
                        className="mt-3 gap-1.5"
                      >
                        <Plus className="h-4 w-4" />
                        Add Delivery Address
                      </Button>
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {addresses.map((addr) => {
                        const selected = addr.id === selectedAddressId;
                        return (
                          <div
                            key={addr.id}
                            onClick={() => setSelectedAddressId(addr.id)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setSelectedAddressId(addr.id);
                              }
                            }}
                            className={`cursor-pointer rounded-xl border p-4 text-left transition-all ${
                              selected
                                ? "border-primary bg-primary/5 ring-1 ring-primary"
                                : "border-border hover:border-primary/40"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline">{addr.label}</Badge>
                                {addr.isDefault && (
                                  <Badge variant="success">Default</Badge>
                                )}
                              </div>
                              {selected && (
                                <CheckCircle2 className="h-4 w-4 text-primary" />
                              )}
                            </div>
                            <p className="mt-2 text-sm font-bold">
                              {addr.fullName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {addr.phone}
                            </p>
                            <p className="mt-1.5 text-xs leading-relaxed text-foreground/85">
                              {addr.addressLine}
                              {addr.area ? `, ${addr.area}` : ""}
                              {addr.upazila ? `, ${addr.upazila}` : ""},{" "}
                              {addr.district}, {addr.division}
                            </p>
                            <div className="mt-3 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingAddress(addr);
                                  setAddressDialogOpen(true);
                                }}
                                className="text-xs font-semibold text-primary hover:underline"
                              >
                                Edit
                              </button>
                              {!addr.isDefault && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    void setDefaultAddress(addr.id);
                                  }}
                                  className="text-xs font-semibold text-muted-foreground hover:text-foreground"
                                >
                                  Set Default
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <CreditCard className="h-5 w-5 text-primary" />
                    Payment Method
                  </CardTitle>
                  <CardDescription>
                    Pay securely online via SSLCommerz or cash on doorstep
                    delivery
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("ONLINE")}
                    className={`rounded-xl border p-4 text-left transition-all ${
                      paymentMethod === "ONLINE"
                        ? "border-primary bg-primary/5 ring-1 ring-primary"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">Online Payment</span>
                      <Badge variant="success">SSLCommerz</Badge>
                    </div>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      Cards, bKash, Nagad, Rocket &amp; Mobile Banking
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("COD")}
                    className={`rounded-xl border p-4 text-left transition-all ${
                      paymentMethod === "COD"
                        ? "border-primary bg-primary/5 ring-1 ring-primary"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">Cash on Delivery</span>
                      <Badge variant="outline">COD</Badge>
                    </div>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      Pay total amount when your courier delivers
                    </p>
                  </button>
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <Card className="h-fit">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
                <CardDescription>
                  {totalItems} item(s) ready for order
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {item.productImage ? (
                          <img
                            src={item.productImage}
                            alt={item.productName}
                            className="size-12 shrink-0 rounded-md object-cover"
                          />
                        ) : (
                          <div className="grid size-12 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                            <Package className="size-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-semibold">
                            {item.productName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.sizeName} × {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-bold">
                        ৳{(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">
                      ৳{subtotal.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Delivery Fee</span>
                    <span className="font-medium">
                      ৳{DELIVERY_FEE.toLocaleString()}
                    </span>
                  </div>
                </div>

                <Separator />

                <div className="flex items-center justify-between text-base font-bold">
                  <span>Total Payable</span>
                  <span className="text-xl text-primary">
                    ৳{total.toLocaleString()}
                  </span>
                </div>

                {submitError && (
                  <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                    {submitError}
                  </p>
                )}

                <Button
                  type="button"
                  size="lg"
                  disabled={isPlacing || !selectedAddressId}
                  onClick={() => void handlePlaceOrder()}
                  className="w-full gap-2"
                >
                  {isPlacing && <Loader2 className="h-4 w-4 animate-spin" />}
                  {paymentMethod === "ONLINE"
                    ? "Place Order & Pay Online"
                    : "Confirm Cash on Delivery Order"}
                </Button>

                <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Truck className="h-3.5 w-3.5 text-primary" />
                    Nationwide plant delivery
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                    Secure checkout
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <AddressFormDialog
          open={addressDialogOpen}
          onOpenChange={setAddressDialogOpen}
          editingAddress={editingAddress}
          onSaved={(saved) => setSelectedAddressId(saved.id)}
        />
      </section>
    </main>
  );
};

export default CheckoutPage;
