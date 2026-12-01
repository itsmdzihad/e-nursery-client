import React, { useState } from "react";
import { CheckCircle2, KeyRound, Loader2, Lock, Mail } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  extractApiErrorMessage,
  useForgotPasswordResetMutation,
  useSendForgotPasswordOtpMutation,
  useVerifyOtpMutation,
} from "@/store/features/auth/authApi";

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [sendOtp, { isLoading: isSending }] =
    useSendForgotPasswordOtpMutation();
  const [verifyOtp, { isLoading: isVerifying }] = useVerifyOtpMutation();
  const [resetPassword, { isLoading: isResetting }] =
    useForgotPasswordResetMutation();

  const [step, setStep] = useState<"email" | "otp" | "reset">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      const res = await sendOtp({ email: email.trim() }).unwrap();
      setStep("otp");
      setInfoMsg(res?.message || "Password reset OTP sent to your email.");
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, "Could not send reset OTP."));
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      await verifyOtp({
        email: email.trim(),
        otp: otp.trim(),
        purpose: "FORGOT_PASSWORD",
      }).unwrap();
      setStep("reset");
      setInfoMsg("OTP verified. Set your new password below.");
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, "Invalid or expired OTP."));
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }
    try {
      await resetPassword({ password, confirmPassword }).unwrap();
      navigate("/login", {
        replace: true,
        state: {
          verifiedEmail: email.trim(),
          notice: "Password reset successfully! Please log in.",
        },
      });
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, "Failed to reset password."));
    }
  };

  return (
    <main className="bg-white text-[#13231c]">
      <section className="auth-garden mx-auto max-w-[760px] px-4 py-16">
        <div className="text-center">
          <h1 className="text-4xl font-bold md:text-6xl">Reset Password</h1>
          <p className="mt-5 text-lg leading-8 text-[#5f6b63]">
            {step === "email" &&
              "Enter your account email to receive a one-time reset code."}
            {step === "otp" && `Enter the OTP sent to ${email}.`}
            {step === "reset" && "Create a new password for your account."}
          </p>
        </div>

        <div className="auth-card-wrap mt-10">
          <span className="floating-leaf leaf-one" />
          <span className="floating-leaf leaf-two" />
          <span className="vine-line" />

          <div className="auth-card rounded-lg border border-[#d9ddd5] bg-[#f7f8f3] p-8 shadow-sm dark:border-[#315341] dark:bg-[#14241d] dark:text-[#eef7ef]">
            {infoMsg && (
              <div className="mb-5 flex items-start gap-2 rounded-md border border-[#49d33f]/40 bg-[#49d33f]/10 px-4 py-3 text-sm font-medium text-[#173f2d] dark:text-[#8de682]">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                <span>{infoMsg}</span>
              </div>
            )}

            {step === "email" && (
              <form onSubmit={handleSendOtp} className="space-y-5">
                <label className="grid gap-2 font-semibold">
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
                      placeholder="you@example.com"
                      className="min-w-0 flex-1 bg-transparent outline-none"
                      required
                    />
                  </span>
                </label>

                {errorMsg && (
                  <p className="rounded-md border border-red-400/40 bg-red-500/10 px-4 py-2.5 text-sm text-red-700 dark:text-red-300">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSending}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#173f2d] font-bold text-white disabled:opacity-60 dark:bg-[#63d857] dark:text-[#06100b]"
                >
                  {isSending && <Loader2 className="size-4 animate-spin" />}
                  {isSending ? "Sending OTP..." : "Send Reset OTP"}
                </button>
              </form>
            )}

            {step === "otp" && (
              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <label className="grid gap-2 font-semibold">
                  Reset OTP
                  <span className="flex h-12 items-center gap-3 rounded-md bg-white px-4 dark:border dark:border-[#315341] dark:bg-[#0f1814]">
                    <KeyRound
                      size={20}
                      className="text-[#173f2d] dark:text-[#63d857]"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="6-digit OTP"
                      className="min-w-0 flex-1 bg-transparent font-mono tracking-widest outline-none"
                      required
                    />
                  </span>
                </label>

                {errorMsg && (
                  <p className="rounded-md border border-red-400/40 bg-red-500/10 px-4 py-2.5 text-sm text-red-700 dark:text-red-300">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isVerifying}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#173f2d] font-bold text-white disabled:opacity-60 dark:bg-[#63d857] dark:text-[#06100b]"
                >
                  {isVerifying && <Loader2 className="size-4 animate-spin" />}
                  {isVerifying ? "Verifying..." : "Verify OTP"}
                </button>
              </form>
            )}

            {step === "reset" && (
              <form onSubmit={handleResetPassword} className="space-y-5">
                <label className="grid gap-2 font-semibold">
                  New Password
                  <span className="flex h-12 items-center gap-3 rounded-md bg-white px-4 dark:border dark:border-[#315341] dark:bg-[#0f1814]">
                    <Lock
                      size={20}
                      className="text-[#173f2d] dark:text-[#63d857]"
                    />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="New password"
                      className="min-w-0 flex-1 bg-transparent outline-none"
                      required
                    />
                  </span>
                </label>

                <label className="grid gap-2 font-semibold">
                  Confirm Password
                  <span className="flex h-12 items-center gap-3 rounded-md bg-white px-4 dark:border dark:border-[#315341] dark:bg-[#0f1814]">
                    <Lock
                      size={20}
                      className="text-[#173f2d] dark:text-[#63d857]"
                    />
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm password"
                      className="min-w-0 flex-1 bg-transparent outline-none"
                      required
                    />
                  </span>
                </label>

                {errorMsg && (
                  <p className="rounded-md border border-red-400/40 bg-red-500/10 px-4 py-2.5 text-sm text-red-700 dark:text-red-300">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isResetting}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#173f2d] font-bold text-white disabled:opacity-60 dark:bg-[#63d857] dark:text-[#06100b]"
                >
                  {isResetting && <Loader2 className="size-4 animate-spin" />}
                  {isResetting ? "Resetting..." : "Set New Password"}
                </button>
              </form>
            )}
          </div>
        </div>

        <p className="mt-8 text-center text-sm text-[#6b6f68]">
          Remembered your password?{" "}
          <Link
            to="/login"
            className="font-bold text-[#173f2d] dark:text-[#63d857]"
          >
            Back to Login
          </Link>
        </p>
      </section>
    </main>
  );
};

export default ForgotPassword;
