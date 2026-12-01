import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  UserRound,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  extractApiErrorMessage,
  useRegisterUserMutation,
  useResendOtpMutation,
  useVerifyOtpMutation,
} from "@/store/features/auth/authApi";
import {
  getDashboardPathByRole,
  selectCurrentUser,
  selectIsAuthenticated,
} from "@/store/features/auth/authSlice";
import { useAppSelector } from "@/store/hooks";

const Register: React.FC = () => {
  const navigate = useNavigate();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const currentUser = useAppSelector(selectCurrentUser);

  const [registerUser, { isLoading: isRegistering }] =
    useRegisterUserMutation();
  const [verifyOtp, { isLoading: isVerifying }] = useVerifyOtpMutation();
  const [resendOtp, { isLoading: isResending }] = useResendOtpMutation();

  const [step, setStep] = useState<"register" | "otp">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated && currentUser) {
      navigate(getDashboardPathByRole(currentUser.role), { replace: true });
    }
  }, [isAuthenticated, currentUser, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!name.trim() || !email.trim() || !password) {
      setErrorMsg("Please fill in your name, email address, and password.");
      return;
    }

    try {
      const res = await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
      }).unwrap();
      setStep("otp");
      setCooldown(60);
      setInfoMsg(
        res?.message ||
          "A verification OTP has been sent to your email. Please check your inbox.",
      );
    } catch (err) {
      setErrorMsg(
        extractApiErrorMessage(err, "Registration failed. Please try again."),
      );
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!otp.trim()) {
      setErrorMsg("Enter the verification OTP sent to your email.");
      return;
    }

    try {
      await verifyOtp({
        email: email.trim(),
        otp: otp.trim(),
        purpose: "SIGN_UP",
      }).unwrap();

      navigate("/login", {
        replace: true,
        state: {
          verifiedEmail: email.trim(),
          notice: "Email verified successfully! You can now log in.",
        },
      });
    } catch (err) {
      setErrorMsg(
        extractApiErrorMessage(err, "OTP verification failed. Please check your code."),
      );
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0 || !email.trim()) return;
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      const res = await resendOtp({
        email: email.trim(),
        purpose: "SIGN_UP",
      }).unwrap();
      setCooldown(60);
      setInfoMsg(
        res?.message || "A new verification OTP has been sent to your email.",
      );
    } catch (err) {
      setErrorMsg(
        extractApiErrorMessage(err, "Could not resend OTP. Please try again."),
      );
    }
  };

  return (
    <main className="bg-white text-[#13231c]">
      <section className="auth-garden mx-auto max-w-[760px] px-4 py-16">
        <div className="text-center">
          <h1 className="text-5xl font-bold md:text-7xl">
            {step === "register" ? "Register" : "Verify Email"}
          </h1>
          <p className="mt-6 text-lg leading-8 text-[#5f6b63]">
            {step === "register"
              ? "Create your nursery account and make future shopping easier."
              : `Enter the 6-digit verification code sent to ${email}.`}
          </p>
        </div>

        <div className="auth-card-wrap mt-12">
          <span className="floating-leaf leaf-one" />
          <span className="floating-leaf leaf-two" />
          <span className="floating-leaf leaf-three" />
          <span className="vine-line" />

          {step === "register" ? (
            <form
              onSubmit={handleRegisterSubmit}
              className="auth-card rounded-lg border border-[#d9ddd5] bg-[#f7f8f3] p-8 shadow-sm dark:border-[#315341] dark:bg-[#14241d] dark:text-[#eef7ef]"
            >
              <label className="grid gap-2 font-semibold text-[#13231c] dark:text-[#eef7ef]">
                Full name
                <span className="flex h-12 items-center gap-3 rounded-md bg-white px-4 dark:border dark:border-[#315341] dark:bg-[#0f1814]">
                  <UserRound
                    size={20}
                    className="text-[#173f2d] dark:text-[#63d857]"
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-[#13231c] outline-none dark:text-[#eef7ef]"
                    placeholder="Your name"
                    required
                  />
                </span>
              </label>

              <label className="mt-5 grid gap-2 font-semibold text-[#13231c] dark:text-[#eef7ef]">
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
                    placeholder="Create a password"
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

              <label className="mt-5 flex items-start gap-3 text-sm leading-6 text-[#13231c] dark:text-[#eef7ef]">
                <input
                  type="checkbox"
                  className="mt-1 size-4 accent-[#173f2d] dark:accent-[#63d857]"
                />
                Send me nursery offers, plant care advice, and seasonal
                reminders.
              </label>

              {errorMsg && (
                <div className="mt-5 rounded-md border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={isRegistering}
                className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#173f2d] font-bold text-white transition-opacity disabled:opacity-60 dark:bg-[#63d857] dark:text-[#06100b]"
              >
                {isRegistering && <Loader2 className="size-4 animate-spin" />}
                {isRegistering ? "Creating Account..." : "Register"}
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleVerifyOtp}
              className="auth-card rounded-lg border border-[#d9ddd5] bg-[#f7f8f3] p-8 shadow-sm dark:border-[#315341] dark:bg-[#14241d] dark:text-[#eef7ef]"
            >
              {infoMsg && (
                <div className="mb-5 flex items-start gap-2.5 rounded-md border border-[#49d33f]/40 bg-[#49d33f]/10 px-4 py-3 text-sm font-medium text-[#173f2d] dark:text-[#8de682]">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                  <span>{infoMsg}</span>
                </div>
              )}

              <label className="grid gap-2 font-semibold text-[#13231c] dark:text-[#eef7ef]">
                Verification OTP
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
                    className="min-w-0 flex-1 bg-transparent font-mono text-lg tracking-widest text-[#13231c] outline-none dark:text-[#eef7ef]"
                    placeholder="620215"
                    required
                  />
                </span>
              </label>

              {errorMsg && (
                <div className="mt-5 rounded-md border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={isVerifying}
                className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#173f2d] font-bold text-white transition-opacity disabled:opacity-60 dark:bg-[#63d857] dark:text-[#06100b]"
              >
                {isVerifying && <Loader2 className="size-4 animate-spin" />}
                {isVerifying ? "Verifying OTP..." : "Verify Email & Continue"}
              </button>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={cooldown > 0 || isResending}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#173f2d] disabled:opacity-50 dark:text-[#63d857]"
                >
                  <RefreshCw
                    className={`size-3.5 ${isResending ? "animate-spin" : ""}`}
                  />
                  {cooldown > 0 ? `Resend OTP in ${cooldown}s` : "Resend OTP"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStep("register");
                    setErrorMsg(null);
                    setInfoMsg(null);
                  }}
                  className="text-[#6b6f68] hover:underline dark:text-[#b9c8bd]"
                >
                  Change email
                </button>
              </div>
            </form>
          )}
        </div>

        <p className="auth-register-panel mt-8 rounded-lg border border-[#d9ddd5] bg-white p-6 text-center text-[#6b6f68] shadow-sm">
          <span className="panel-leaf" />
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-bold text-[#173f2d] dark:text-[#63d857]"
          >
            Login here
          </Link>
        </p>
      </section>
    </main>
  );
};

export default Register;
