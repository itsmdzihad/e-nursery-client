import React, { useEffect, useState } from "react";
import {
  Bell,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
  UserCog,
} from "lucide-react";
import { SingleImageUpload } from "@/components/dashboard/ImageUploadField";
import { useTheme } from "@/components/theme/ThemeProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  extractApiErrorMessage,
  useGetMyProfileQuery,
  useResendOtpMutation,
  useResetPasswordMutation,
  useSendResetPasswordOtpMutation,
  useUpdateMyProfileMutation,
  useVerifyOtpMutation,
} from "@/store/features/auth/authApi";
import { selectCurrentUser } from "@/store/features/auth/authSlice";
import {
  selectAdminPreferences,
  updatePreferences,
} from "@/store/features/preferences/preferencesSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

const AdminProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const adminPrefs = useAppSelector(selectAdminPreferences);
  const { theme, toggleTheme } = useTheme();
  const currentUser = useAppSelector(selectCurrentUser);

  const { data: profileRes, isFetching: isFetchingProfile } =
    useGetMyProfileQuery();
  const liveUser = profileRes?.data ?? currentUser;

  const [updateMyProfile, { isLoading: isUpdatingProfile }] =
    useUpdateMyProfileMutation();
  const [sendResetOtp, { isLoading: isSendingOtp }] =
    useSendResetPasswordOtpMutation();
  const [verifyOtp, { isLoading: isVerifyingOtp }] = useVerifyOtpMutation();
  const [resendOtp, { isLoading: isResendingOtp }] = useResendOtpMutation();
  const [resetPassword, { isLoading: isResettingPassword }] =
    useResetPasswordMutation();

  const [name, setName] = useState(liveUser?.name ?? "");
  const [avatarPreview, setAvatarPreview] = useState(liveUser?.avatar ?? "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [profileFeedback, setProfileFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [securityStep, setSecurityStep] = useState<
    "request" | "verify" | "change"
  >("request");
  const [otp, setOtp] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [securityFeedback, setSecurityFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [lowStockThreshold, setLowStockThreshold] = useState(
    adminPrefs.lowStockThreshold,
  );
  const [emailOrderAlerts, setEmailOrderAlerts] = useState(
    adminPrefs.emailOrderAlerts,
  );
  const [emailPaymentAlerts, setEmailPaymentAlerts] = useState(
    adminPrefs.emailPaymentAlerts,
  );
  const [prefsSaved, setPrefsSaved] = useState(false);

  useEffect(() => {
    if (liveUser) {
      setName(liveUser.name);
      setAvatarPreview(liveUser.avatar ?? "");
      setAvatarFile(null);
    }
  }, [liveUser]);

  useEffect(() => {
    setLowStockThreshold(adminPrefs.lowStockThreshold);
    setEmailOrderAlerts(adminPrefs.emailOrderAlerts);
    setEmailPaymentAlerts(adminPrefs.emailPaymentAlerts);
  }, [adminPrefs]);

  const displayName = liveUser?.name || "Admin";
  const displayEmail = liveUser?.email || "";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileFeedback(null);

    if (!name.trim()) {
      setProfileFeedback({
        type: "error",
        text: "Display name is required.",
      });
      return;
    }

    try {
      const res = await updateMyProfile({
        name: name.trim(),
        avatarFile,
      }).unwrap();
      setAvatarFile(null);
      setProfileFeedback({
        type: "success",
        text: res?.message || "Profile updated successfully.",
      });
    } catch (err) {
      setProfileFeedback({
        type: "error",
        text: extractApiErrorMessage(err, "Failed to update profile."),
      });
    }
  };

  const handleRequestResetOtp = async () => {
    setSecurityFeedback(null);
    try {
      const res = await sendResetOtp().unwrap();
      setSecurityStep("verify");
      setSecurityFeedback({
        type: "success",
        text:
          res?.message ||
          "A verification OTP has been sent to your admin email.",
      });
    } catch (err) {
      setSecurityFeedback({
        type: "error",
        text: extractApiErrorMessage(err, "Could not send password reset OTP."),
      });
    }
  };

  const handleVerifyResetOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityFeedback(null);
    if (!otp.trim() || !displayEmail) {
      setSecurityFeedback({
        type: "error",
        text: "Enter the OTP sent to your email.",
      });
      return;
    }

    try {
      const res = await verifyOtp({
        email: displayEmail,
        otp: otp.trim(),
        purpose: "RESET_PASSWORD",
      }).unwrap();
      setSecurityStep("change");
      setOtp("");
      setSecurityFeedback({
        type: "success",
        text:
          res?.message ||
          "OTP verified. You can now set your new password below.",
      });
    } catch (err) {
      setSecurityFeedback({
        type: "error",
        text: extractApiErrorMessage(err, "Invalid or expired OTP code."),
      });
    }
  };

  const handleResendResetOtp = async () => {
    if (!displayEmail) return;
    setSecurityFeedback(null);
    try {
      const res = await resendOtp({
        email: displayEmail,
        purpose: "RESET_PASSWORD",
      }).unwrap();
      setSecurityFeedback({
        type: "success",
        text: res?.message || "OTP resent. Please check your inbox.",
      });
    } catch (err) {
      setSecurityFeedback({
        type: "error",
        text: extractApiErrorMessage(err, "Could not resend OTP."),
      });
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityFeedback(null);

    if (!oldPassword || !newPassword) {
      setSecurityFeedback({
        type: "error",
        text: "Enter both your current and new password.",
      });
      return;
    }
    if (newPassword.length < 5) {
      setSecurityFeedback({
        type: "error",
        text: "New password must be at least 5 characters.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setSecurityFeedback({
        type: "error",
        text: "New password and confirmation do not match.",
      });
      return;
    }

    try {
      const res = await resetPassword({
        oldPassword,
        newPassword,
      }).unwrap();
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSecurityStep("request");
      setSecurityFeedback({
        type: "success",
        text: res?.message || "Password changed successfully.",
      });
    } catch (err) {
      setSecurityFeedback({
        type: "error",
        text: extractApiErrorMessage(err, "Failed to update password."),
      });
    }
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(
      updatePreferences({
        lowStockThreshold: Math.max(1, Number(lowStockThreshold) || 5),
        emailOrderAlerts,
        emailPaymentAlerts,
      }),
    );
    setPrefsSaved(true);
    setTimeout(() => setPrefsSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Profile &amp; Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your admin account profile, OTP-verified password security, and
          dashboard theme preferences.
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {liveUser?.avatar ? (
              <img
                src={liveUser.avatar}
                alt={displayName}
                className="h-16 w-16 rounded-full border-2 border-primary/40 object-cover"
              />
            ) : (
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-2 border-primary/40 bg-secondary text-xl font-bold text-primary">
                {initials}
              </div>
            )}

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-foreground">
                  {displayName}
                </h2>
                <Badge variant="default">
                  <ShieldCheck className="h-3 w-3" />
                  {liveUser?.role ?? "ADMIN"}
                </Badge>
                <Badge
                  variant={liveUser?.isVerified ? "success" : "warning"}
                >
                  {liveUser?.isVerified ? "Verified" : "Unverified"}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{displayEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {isFetchingProfile && (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
            )}
            <span>
              {liveUser?.updatedAt
                ? `Updated ${new Date(liveUser.updatedAt).toLocaleDateString()}`
                : "Synced with backend"}
            </span>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">
            <UserCog className="h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="security">
            <KeyRound className="h-4 w-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="preferences">
            <Bell className="h-4 w-4" />
            Preferences
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Admin Information</CardTitle>
              <CardDescription>
                Update your display name and upload a profile photo directly from
                your computer.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="space-y-2">
                  <Label>Profile Photo</Label>
                  <SingleImageUpload
                    value={avatarPreview}
                    onChange={(nextPreview, file) => {
                      setAvatarPreview(nextPreview);
                      setAvatarFile(file ?? null);
                    }}
                    label="Upload profile photo from PC"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="admin-name">Full Name *</Label>
                    <Input
                      id="admin-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-10 text-sm"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="admin-email">Email Address</Label>
                    <Input
                      id="admin-email"
                      type="email"
                      value={displayEmail}
                      disabled
                      className="h-10 text-sm opacity-75"
                    />
                  </div>
                </div>

                {profileFeedback && (
                  <p
                    className={
                      profileFeedback.type === "error"
                        ? "rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
                        : "flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-xs font-medium text-primary"
                    }
                  >
                    {profileFeedback.type === "success" && (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    )}
                    {profileFeedback.text}
                  </p>
                )}

                <div className="flex justify-end pt-1">
                  <Button
                    type="submit"
                    disabled={isUpdatingProfile}
                    className="gap-2"
                  >
                    {isUpdatingProfile && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    {isUpdatingProfile ? "Saving..." : "Save Profile"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Change Password (OTP Verified)
              </CardTitle>
              <CardDescription>
                Step 1: Request an OTP to {displayEmail} → Step 2: Verify OTP →
                Step 3: Set your new password.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={securityStep === "request" ? "default" : "success"}
                >
                  1. Request OTP
                </Badge>
                <Badge
                  variant={
                    securityStep === "verify"
                      ? "default"
                      : securityStep === "change"
                        ? "success"
                        : "outline"
                  }
                >
                  2. Verify OTP
                </Badge>
                <Badge
                  variant={securityStep === "change" ? "default" : "outline"}
                >
                  3. Update Password
                </Badge>
              </div>

              {securityFeedback && (
                <div
                  className={
                    securityFeedback.type === "error"
                      ? "rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs font-medium text-destructive"
                      : "flex items-center gap-2 rounded-md border border-primary/30 bg-primary/10 px-3 py-2.5 text-xs font-medium text-primary"
                  }
                >
                  {securityFeedback.type === "success" && (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  )}
                  <span>{securityFeedback.text}</span>
                </div>
              )}

              {securityStep === "request" && (
                <div className="space-y-4 rounded-xl border border-border bg-secondary/35 p-4">
                  <p className="text-sm text-muted-foreground">
                    For security, changing your password requires a one-time
                    verification code sent to{" "}
                    <span className="font-semibold text-foreground">
                      {displayEmail}
                    </span>
                    .
                  </p>
                  <Button
                    type="button"
                    onClick={() => void handleRequestResetOtp()}
                    disabled={isSendingOtp}
                    className="gap-2"
                  >
                    {isSendingOtp && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    {isSendingOtp ? "Sending OTP..." : "Send Verification OTP"}
                  </Button>
                </div>
              )}

              {securityStep === "verify" && (
                <form
                  onSubmit={handleVerifyResetOtp}
                  className="space-y-4 rounded-xl border border-border bg-secondary/35 p-4"
                >
                  <div className="space-y-2">
                    <Label htmlFor="reset-otp">Verification OTP *</Label>
                    <Input
                      id="reset-otp"
                      inputMode="numeric"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="Enter 6-digit OTP"
                      className="h-10 max-w-xs font-mono text-sm tracking-widest"
                      required
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="submit"
                      disabled={isVerifyingOtp}
                      className="gap-2"
                    >
                      {isVerifyingOtp && (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      )}
                      {isVerifyingOtp ? "Verifying..." : "Verify OTP"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isResendingOtp}
                      onClick={() => void handleResendResetOtp()}
                      className="gap-1.5"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${isResendingOtp ? "animate-spin" : ""}`}
                      />
                      Resend OTP
                    </Button>
                  </div>
                </form>
              )}

              {securityStep === "change" && (
                <form
                  onSubmit={handlePasswordSubmit}
                  className="max-w-md space-y-4"
                >
                  <div className="space-y-2">
                    <Label htmlFor="old-password">Current Password</Label>
                    <div className="relative">
                      <Input
                        id="old-password"
                        type={showPasswords ? "text" : "password"}
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                        className="h-10 pr-10 text-sm"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords((p) => !p)}
                        aria-label="Toggle password visibility"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPasswords ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="new-password">New Password</Label>
                    <Input
                      id="new-password"
                      type={showPasswords ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="h-10 text-sm"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">
                      Confirm New Password
                    </Label>
                    <Input
                      id="confirm-password"
                      type={showPasswords ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="h-10 text-sm"
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isResettingPassword}
                    className="gap-2"
                  >
                    {isResettingPassword && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    {isResettingPassword ? "Updating..." : "Update Password"}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preferences">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Dashboard &amp; Nursery Preferences
              </CardTitle>
              <CardDescription>
                Customize theme appearance, low-stock warning threshold, and
                admin notifications.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSavePreferences} className="space-y-5">
                <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    {theme === "dark" ? (
                      <Moon className="h-5 w-5 text-primary" />
                    ) : (
                      <Sun className="h-5 w-5 text-primary" />
                    )}
                    <div>
                      <p className="text-sm font-medium">Theme Mode</p>
                      <p className="text-xs text-muted-foreground">
                        Currently using{" "}
                        <span className="font-semibold capitalize">
                          {theme}
                        </span>{" "}
                        botanical palette
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={toggleTheme}
                  >
                    Switch to {theme === "dark" ? "Light" : "Dark"}
                  </Button>
                </div>

                <Separator />

                <div className="space-y-2 sm:max-w-xs">
                  <Label htmlFor="low-stock-threshold">
                    Low Stock Alert Threshold (Units)
                  </Label>
                  <Input
                    id="low-stock-threshold"
                    type="number"
                    min={1}
                    max={100}
                    value={lowStockThreshold}
                    onChange={(e) =>
                      setLowStockThreshold(Number(e.target.value))
                    }
                    className="h-10 text-sm"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3">
                    <div>
                      <p className="text-sm font-medium">New Order Alerts</p>
                      <p className="text-xs text-muted-foreground">
                        Receive alerts when customers place or cancel orders
                      </p>
                    </div>
                    <Switch
                      checked={emailOrderAlerts}
                      onCheckedChange={setEmailOrderAlerts}
                      className="border border-border data-[state=checked]:bg-primary data-[state=unchecked]:bg-muted"
                    />
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3">
                    <div>
                      <p className="text-sm font-medium">
                        Payment &amp; Refund Alerts
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Get notified on gateway settlements and refund requests
                      </p>
                    </div>
                    <Switch
                      checked={emailPaymentAlerts}
                      onCheckedChange={setEmailPaymentAlerts}
                      className="border border-border data-[state=checked]:bg-primary data-[state=unchecked]:bg-muted"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  {prefsSaved ? (
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                      <CheckCircle2 className="h-4 w-4" />
                      Preferences updated
                    </span>
                  ) : (
                    <span />
                  )}
                  <Button type="submit">Save Preferences</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminProfilePage;
