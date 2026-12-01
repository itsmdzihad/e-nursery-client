import React, { useEffect, useState } from "react";
import {
  Bell,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Moon,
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
import { useAdminCatalog } from "@/context/adminCatalogStore";

const AdminProfilePage: React.FC = () => {
  const { adminProfile, updateAdminProfile } = useAdminCatalog();
  const { theme, toggleTheme } = useTheme();

  const [name, setName] = useState(adminProfile.name);
  const [email, setEmail] = useState(adminProfile.email);
  const [phone, setPhone] = useState(adminProfile.phone);
  const [avatar, setAvatar] = useState(adminProfile.avatar);
  const [profileSaved, setProfileSaved] = useState(false);

  const [otpSent, setOtpSent] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [lowStockThreshold, setLowStockThreshold] = useState(
    adminProfile.lowStockThreshold,
  );
  const [emailOrderAlerts, setEmailOrderAlerts] = useState(
    adminProfile.emailOrderAlerts,
  );
  const [emailPaymentAlerts, setEmailPaymentAlerts] = useState(
    adminProfile.emailPaymentAlerts,
  );
  const [prefsSaved, setPrefsSaved] = useState(false);

  useEffect(() => {
    setName(adminProfile.name);
    setEmail(adminProfile.email);
    setPhone(adminProfile.phone);
    setAvatar(adminProfile.avatar);
    setLowStockThreshold(adminProfile.lowStockThreshold);
    setEmailOrderAlerts(adminProfile.emailOrderAlerts);
    setEmailPaymentAlerts(adminProfile.emailPaymentAlerts);
  }, [adminProfile]);

  const initials = adminProfile.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    updateAdminProfile({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      avatar,
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      setPasswordMsg({
        type: "error",
        text: "Enter both your current and new password.",
      });
      return;
    }
    if (newPassword.length < 5) {
      setPasswordMsg({
        type: "error",
        text: "New password must be at least 5 characters.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({
        type: "error",
        text: "New password and confirmation do not match.",
      });
      return;
    }

    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordMsg({
      type: "success",
      text: "Password updated in local UI preview.",
    });
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    updateAdminProfile({
      lowStockThreshold: Math.max(1, Number(lowStockThreshold) || 5),
      emailOrderAlerts,
      emailPaymentAlerts,
    });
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
          Manage your admin account details, security password, and dashboard
          preferences.
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {adminProfile.avatar ? (
              <img
                src={adminProfile.avatar}
                alt={adminProfile.name}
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
                  {adminProfile.name}
                </h2>
                <Badge variant="default">
                  <ShieldCheck className="h-3 w-3" />
                  {adminProfile.role}
                </Badge>
                <Badge
                  variant={adminProfile.isVerified ? "success" : "warning"}
                >
                  {adminProfile.isVerified ? "Verified" : "Unverified"}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {adminProfile.email} · {adminProfile.phone || "No phone added"}
              </p>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Last updated {new Date(adminProfile.updatedAt).toLocaleDateString()}
          </p>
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
                Update your display name, contact phone, and profile photo from
                your computer.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="space-y-2">
                  <Label>Profile Photo</Label>
                  <SingleImageUpload
                    value={avatar}
                    onChange={setAvatar}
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
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="admin-phone">Phone Number</Label>
                    <Input
                      id="admin-phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="h-10 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="admin-email">Email Address *</Label>
                  <Input
                    id="admin-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-10 text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  {profileSaved ? (
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                      <CheckCircle2 className="h-4 w-4" />
                      Profile changes saved
                    </span>
                  ) : (
                    <span />
                  )}
                  <Button type="submit">Save Profile</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Change Password</CardTitle>
                <CardDescription>
                  Update your admin login password.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="old-password">Current Password</Label>
                    <div className="relative">
                      <Input
                        id="old-password"
                        type={showPasswords ? "text" : "password"}
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                        className="h-10 pr-10 text-sm"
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
                    />
                  </div>

                  {passwordMsg && (
                    <p
                      className={
                        passwordMsg.type === "error"
                          ? "rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
                          : "rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-xs font-medium text-primary"
                      }
                    >
                      {passwordMsg.text}
                    </p>
                  )}

                  <Button type="submit" className="w-full">
                    Update Password
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Password Reset Verification
                </CardTitle>
                <CardDescription>
                  Request a one-time verification code to {adminProfile.email}.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl border border-border bg-secondary/40 p-4 text-xs leading-relaxed text-muted-foreground">
                  Before resetting credentials via OTP, request a 6-digit code
                  to your verified admin inbox.
                </div>

                {otpSent && (
                  <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2.5 text-xs font-medium text-primary">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Preview OTP request triggered for {adminProfile.email}.
                  </div>
                )}

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOtpSent(true)}
                  className="w-full"
                >
                  {otpSent ? "Resend Password Reset OTP" : "Request Reset OTP"}
                </Button>
              </CardContent>
            </Card>
          </div>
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
