import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  extractApiErrorMessage,
  useLoginUserMutation,
  useResendOtpMutation,
  useVerifyOtpMutation,
} from "@/store/features/auth/authApi";
import {
  getDashboardPathByRole,
  selectCurrentUser,
  selectIsAuthenticated,
} from "@/store/features/auth/authSlice";
import { useAppSelector } from "@/store/hooks";

interface LoginLocationState {
  verifiedEmail?: string;
  notice?: string;
  from?: string;
}

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LoginLocationState | null) ?? null;

  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const currentUser = useAppSelector(selectCurrentUser);

  const [loginUser, { isLoading: isLoggingIn }] = useLoginUserMutation();
  const [resendOtp, { isLoading: isResending }] = useResendOtpMutation();
  const [verifyOtp, { isLoading: isVerifying }] = useVerifyOtpMutation();

  const [email, setEmail] = useState(state?.verifiedEmail ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [needsVerification, setNeedsVerification] = useState(false);
  const [otp, setOtp] = useState("");

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(
    state?.notice ?? null,
  );

  useEffect(() => {
    if (isAuthenticated && currentUser) {
      const target =
        state?.from && currentUser.role === "CUSTOMER"
          ? state.from
          : getDashboardPathByRole(currentUser.role);
      navigate(target, { replace: true });
    }
  }, [isAuthenticated, currentUser, navigate, state?.from]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setNoticeMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg("Please enter both your email address and password.");
      return;
    }

    try {
      const res = await loginUser({
        email: email.trim(),
        password,
      }).unwrap();

      const loggedInUser = res?.data;
      const target =
        state?.from && loggedInUser?.role === "CUSTOMER"
          ? state.from
          : getDashboardPathByRole(loggedInUser?.role);
      navigate(target, { replace: true });
    } catch (err) {
      const msg = extractApiErrorMessage(
        err,
        "Invalid email or password. Please try again.",
      );
      setErrorMsg(msg);
      if (msg.toLowerCase().includes("not verified")) {
        setNeedsVerification(true);
      }
    }
  };

  const handleResendVerificationOtp = async () => {
    if (!email.trim()) return;
    setErrorMsg(null);
    try {
      const res = await resendOtp({
        email: email.trim(),
        purpose: "SIGN_UP",
      }).unwrap();
      setNoticeMsg(
        res?.message || "Verification OTP sent to your email inbox.",
      );
    } catch (err) {
      setErrorMsg(
        extractApiErrorMessage(err, "Failed to resend verification OTP."),
      );
    }
  };

  const handleVerifyInlineOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!otp.trim() || !email.trim()) return;
    try {
      await verifyOtp({
        email: email.trim(),
        otp: otp.trim(),
        purpose: "SIGN_UP",
      }).unwrap();
      setNeedsVerification(false);
      setOtp("");
      setNoticeMsg("Email verified! You can now log in with your password.");
    } catch (err) {
      setErrorMsg(
        extractApiErrorMessage(err, "Invalid or expired OTP code."),
      );
    }
  };

  return (
    <main className="bg-white text-[#13231c]">
      <section className="auth-garden mx-auto max-w-[760px] px-4 py-16">
        <div className="text-center">
          <h1 className="text-5xl font-bold md:text-7xl">Login</h1>
          <p className="mt-6 text-lg leading-8 text-[#5f6b63]">
            Welcome back. Login to access your nursery dashboard, manage orders,
            and keep planting plans organized.
          </p>
        </div>

        <div className="auth-card-wrap mt-12">
          <span className="floating-leaf leaf-one" />
          <span className="floating-leaf leaf-two" />
          <span className="floating-leaf leaf-three" />
          <span className="vine-line" />

          <form
            onSubmit={handleLoginSubmit}
            className="auth-card rounded-lg border border-[#d9ddd5] bg-[#f7f8f3] p-8 shadow-sm dark:border-[#315341] dark:bg-[#14241d] dark:text-[#eef7ef]"
          >
            {noticeMsg && (
              <div className="mb-5 flex items-start gap-2.5 rounded-md border border-[#49d33f]/40 bg-[#49d33f]/10 px-4 py-3 text-sm font-medium text-[#173f2d] dark:text-[#8de682]">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                <span>{noticeMsg}</span>
              </div>
            )}

            <label className="grid gap-2 font-semibold text-[#13231c] dark:text-[#eef7ef]">
              Email address
              <span className="flex h-12 items-center gap-3 rounded-md bg-white px-4 dark:border dark:border-[#315341] dark:bg-[#0f1814]">
                <Mail
                  size={20}
                  className="text-[#173f2d] dark:text-[#63d857]"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-[#13231c] outline-none dark:text-[#eef7ef]"
                  placeholder="you@example.com"
                  required
                />
              </span>
            </label>

            <label className="mt-5 grid gap-2 font-semibold text-[#13231c] dark:text-[#eef7ef]">
              Password
              <span className="flex h-12 items-center gap-3 rounded-md bg-white px-4 dark:border dark:border-[#315341] dark:bg-[#0f1814]">
                <Lock
                  size={20}
                  className="text-[#173f2d] dark:text-[#63d857]"
                />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-[#13231c] outline-none dark:text-[#eef7ef]"
                  placeholder="Your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                  className="text-[#6b6f68] hover:text-[#173f2d] dark:text-[#b9c8bd] dark:hover:text-[#63d857]"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </span>
            </label>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-[#13231c] dark:text-[#eef7ef]">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="size-4 accent-[#173f2d] dark:accent-[#63d857]"
                />
                Remember me
              </label>
              <Link
                to="/forgot-password"
                className="font-semibold text-[#173f2d] dark:text-[#63d857]"
              >
                Forgot password?
              </Link>
            </div>

            {errorMsg && (
              <div className="mt-5 rounded-md border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300">
                <p>{errorMsg}</p>
                {needsVerification && (
                  <button
                    type="button"
                    onClick={handleResendVerificationOtp}
                    disabled={isResending}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold underline"
                  >
                    {isResending ? "Sending OTP..." : "Send verification OTP now"}
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#173f2d] font-bold text-white transition-opacity disabled:opacity-60 dark:bg-[#63d857] dark:text-[#06100b]"
            >
              {isLoggingIn && <Loader2 className="size-4 animate-spin" />}
              {isLoggingIn ? "Signing In..." : "Login"}
            </button>
          </form>

          {needsVerification && (
            <form
              onSubmit={handleVerifyInlineOtp}
              className="auth-card mt-5 rounded-lg border border-[#d9ddd5] bg-[#f7f8f3] p-6 shadow-sm dark:border-[#315341] dark:bg-[#14241d] dark:text-[#eef7ef]"
            >
              <h2 className="text-lg font-bold">Verify Your Email</h2>
              <p className="mt-1 text-sm text-[#5f6b63] dark:text-[#b9c8bd]">
                Enter the OTP sent to {email} to activate your account.
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <span className="flex h-11 flex-1 items-center gap-2.5 rounded-md bg-white px-3.5 dark:border dark:border-[#315341] dark:bg-[#0f1814]">
                  <KeyRound
                    size={18}
                    className="text-[#173f2d] dark:text-[#63d857]"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    className="min-w-0 flex-1 bg-transparent font-mono outline-none"
                    required
                  />
                </span>
                <button
                  type="submit"
                  disabled={isVerifying}
                  className="h-11 rounded-md bg-[#173f2d] px-6 font-semibold text-white disabled:opacity-60 dark:bg-[#63d857] dark:text-[#06100b]"
                >
                  {isVerifying ? "Verifying..." : "Verify"}
                </button>
              </div>
            </form>
          )}
        </div>

        <section className="auth-register-panel mt-8 rounded-lg border border-[#d9ddd5] bg-white p-8 text-center shadow-sm">
          <span className="panel-leaf" />
          <h2 className="text-2xl font-bold">New customer?</h2>
          <p className="mx-auto mt-3 max-w-lg text-[#6b6f68]">
            Create an account to save your information, track orders, and keep a
            wishlist for future planting plans.
          </p>
          <Link
            to="/register"
            className="mt-6 inline-flex rounded-md bg-[#173f2d] px-8 py-3 font-bold text-white dark:bg-[#63d857] dark:text-[#06100b]"
          >
            Create an Account
          </Link>
        </section>
      </section>
    </main>
  );
};

export default Login;
