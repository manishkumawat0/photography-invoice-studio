import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useStudioStore } from "@/stores/useStudioStore";
import { useNavigate } from "@tanstack/react-router";
import { CheckCircle, ImageIcon, Loader2, Shield, Users } from "lucide-react";
import type React from "react";
import { useEffect, useState } from "react";

const FEATURES = [
  {
    icon: ImageIcon,
    label: "Smart Invoice Management",
    desc: "Professional PDF invoices with GST",
  },
  {
    icon: Users,
    label: "Client & Team CRM",
    desc: "Full client profiles & staff schedules",
  },
  {
    icon: CheckCircle,
    label: "End-to-End Delivery",
    desc: "Track shoots from booking to album",
  },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const isSetupComplete = useStudioStore((s) => s.isSetupComplete);
  const isStudioHydrated = useStudioStore((s) => s.isHydrated);

  const [email, setEmail] = useState("admin@studio.com");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showForgot, setShowForgot] = useState(false);

  useEffect(() => {
    if (!auth.isHydrated || !isStudioHydrated) return;
    if (auth.isAuthenticated) {
      navigate({ to: isSetupComplete ? "/dashboard" : "/setup" });
    }
  }, [
    auth.isAuthenticated,
    auth.isHydrated,
    isSetupComplete,
    isStudioHydrated,
    navigate,
  ]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    auth.clearError();
    const success = await auth.login(email, password);
    if (success) {
      navigate({ to: isSetupComplete ? "/dashboard" : "/setup" });
    }
  };

  return (
    <div
      id="login-page"
      className="min-h-screen flex"
      style={{ background: "#FFFFFF" }}
    >
      {/* ── Left panel (desktop only) ── */}
      <div
        className="hidden lg:flex flex-col justify-between w-[480px] min-h-screen p-10"
        style={{
          background:
            "linear-gradient(160deg, #1a0a0a 0%, #1f0909 40%, #2d0a0a 100%)",
        }}
      >
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: "#DC2626" }}
          >
            <CameraIcon className="w-6 h-6" style={{ color: "white" }} />
          </div>
          <div>
            <p className="font-display font-bold text-white text-sm leading-tight">
              Photography Invoice Studio
            </p>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>
              Professional ERP
            </p>
          </div>
        </div>

        {/* Hero illustration */}
        <div className="flex flex-col items-center py-10 gap-6">
          <div
            className="w-40 h-40 rounded-3xl flex items-center justify-center"
            style={{
              background: "rgba(220,38,38,0.15)",
              border: "1px solid rgba(220,38,38,0.25)",
            }}
          >
            <CameraIllustration />
          </div>
          <div className="text-center">
            <h2 className="font-display font-bold text-2xl text-white mb-2">
              Manage your studio,
            </h2>
            <h2
              className="font-display font-bold text-2xl mb-3"
              style={{ color: "#DC2626" }}
            >
              delight your clients.
            </h2>
            <p
              className="text-sm leading-relaxed"
              style={{ color: "rgba(255,255,255,0.55)" }}
            >
              The complete photography business platform — from first booking to
              final album delivery.
            </p>
          </div>
        </div>

        {/* Feature bullets */}
        <div className="space-y-4">
          {FEATURES.map(({ icon: Icon, label, desc }) => (
            <div key={label} className="flex items-start gap-3">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: "rgba(220,38,38,0.2)" }}
              >
                <Icon className="w-4 h-4" style={{ color: "#DC2626" }} />
              </div>
              <div>
                <p className="font-semibold text-sm text-white">{label}</p>
                <p
                  className="text-xs"
                  style={{ color: "rgba(255,255,255,0.45)" }}
                >
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-10">
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-3 mb-8">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ background: "#DC2626" }}
          >
            <CameraIcon className="w-7 h-7 text-white" />
          </div>
          <div>
            <p
              className="font-display font-bold text-base leading-tight"
              style={{ color: "#111827" }}
            >
              Photography Invoice Studio
            </p>
            <p className="text-xs" style={{ color: "#6b7280" }}>
              Professional Studio ERP
            </p>
          </div>
        </div>

        {/* Login card */}
        <div
          className="w-full max-w-sm rounded-2xl p-8"
          style={{
            background: "#FFFFFF",
            border: "1px solid #f3f4f6",
            boxShadow: "0 8px 40px rgba(0,0,0,0.08)",
          }}
        >
          <div className="mb-7">
            <h1
              className="font-display font-bold text-2xl mb-1"
              style={{ color: "#111827" }}
            >
              Welcome Back
            </h1>
            <p className="text-sm" style={{ color: "#6b7280" }}>
              Sign in to your Photography Studio
            </p>
          </div>

          {showForgot ? (
            <div className="space-y-4">
              <div
                className="flex items-center gap-3 p-3 rounded-xl"
                style={{ background: "#eff6ff", border: "1px solid #bfdbfe" }}
              >
                <Shield
                  className="w-5 h-5 flex-shrink-0"
                  style={{ color: "#2563eb" }}
                />
                <p className="text-xs" style={{ color: "#374151" }}>
                  Contact your administrator to reset your password.
                  <br />
                  Default admin: <strong>admin@studio.com</strong>
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                className="w-full h-10 text-sm"
                onClick={() => setShowForgot(false)}
              >
                Back to Login
              </Button>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4" noValidate>
              {/* Error message */}
              {auth.error && (
                <div
                  className="flex items-center gap-2 p-3 rounded-xl text-xs"
                  style={{
                    background: "#fef2f2",
                    border: "1px solid #fecaca",
                    color: "#DC2626",
                  }}
                  data-ocid="login.error_state"
                >
                  <Shield className="w-4 h-4 flex-shrink-0" />
                  {auth.error}
                </div>
              )}

              {/* Email */}
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-medium mb-1.5"
                  style={{ color: "#374151" }}
                >
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@studio.com"
                  className="w-full h-11 px-3 rounded-lg text-sm outline-none transition-colors"
                  style={{
                    border: "1.5px solid #e5e7eb",
                    background: "#f9fafb",
                    color: "#111827",
                  }}
                  data-ocid="login.input"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium mb-1.5"
                  style={{ color: "#374151" }}
                >
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full h-11 px-3 rounded-lg text-sm outline-none transition-colors"
                  style={{
                    border: "1.5px solid #e5e7eb",
                    background: "#f9fafb",
                    color: "#111827",
                  }}
                />
              </div>

              {/* Remember me + Forgot password */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded"
                    data-ocid="login.checkbox"
                  />
                  <span className="text-xs" style={{ color: "#6b7280" }}>
                    Remember me
                  </span>
                </label>
                <button
                  type="button"
                  className="text-xs font-medium hover:underline"
                  style={{ color: "#DC2626" }}
                  onClick={() => setShowForgot(true)}
                >
                  Forgot password?
                </button>
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-sm font-semibold gap-2"
                disabled={auth.isLoggingIn}
                style={{ background: "#DC2626", color: "white" }}
                data-ocid="login.submit_button"
              >
                {auth.isLoggingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>Sign In</>
                )}
              </Button>
            </form>
          )}

          <div className="mt-6 pt-6" style={{ borderTop: "1px solid #f3f4f6" }}>
            <p className="text-xs text-center" style={{ color: "#9ca3af" }}>
              Photography Invoice Studio — Professional ERP
              <br />
              Your data is stored securely.
            </p>
          </div>
        </div>

        {/* Feature summary on mobile */}
        <div className="lg:hidden mt-8 w-full max-w-sm space-y-3">
          {FEATURES.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-3">
              <Icon
                className="w-4 h-4 flex-shrink-0"
                style={{ color: "#DC2626" }}
              />
              <p className="text-sm" style={{ color: "#374151" }}>
                {label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Inline SVG components ──

function CameraIcon({
  className,
  style,
}: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      className={className}
      style={style}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

function CameraIllustration() {
  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="20"
        width="72"
        height="46"
        rx="10"
        fill="#DC2626"
        fillOpacity="0.9"
      />
      <rect
        x="28"
        y="8"
        width="24"
        height="16"
        rx="5"
        fill="#DC2626"
        fillOpacity="0.9"
      />
      <circle cx="40" cy="43" r="16" fill="#b91c1c" />
      <circle
        cx="40"
        cy="43"
        r="11"
        fill="white"
        fillOpacity="0.12"
        stroke="white"
        strokeWidth="2"
      />
      <circle cx="40" cy="43" r="6" fill="white" fillOpacity="0.18" />
      <circle cx="34" cy="37" r="2.5" fill="white" fillOpacity="0.5" />
      <circle cx="62" cy="28" r="4" fill="white" fillOpacity="0.7" />
    </svg>
  );
}
