import { getOrCreateProfile } from "@/api/bikeApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/appStore";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Bike, Eye, EyeOff, Loader2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
}

export function AuthModal() {
  const { showAuthModal, authTab, closeAuthModal, setUser, openAuthModal } =
    useAppStore();
  const { login, loginStatus, identity } = useInternetIdentity();

  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Register form state
  const [regForm, setRegForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [regErrors, setRegErrors] = useState<FormErrors>({});

  // Login form state
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [loginErrors, setLoginErrors] = useState<FormErrors>({});

  const overlayRef = useRef<HTMLDivElement>(null);

  // Handle escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAuthModal();
    };
    if (showAuthModal) {
      document.addEventListener("keydown", handler);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [showAuthModal, closeAuthModal]);

  // After Internet Identity login, fetch/create profile
  useEffect(() => {
    if (loginStatus === "success" && identity) {
      setIsSubmitting(true);
      const email =
        loginForm.email ||
        `${identity.getPrincipal().toString().slice(0, 8)}@velocitybikes.in`;
      const fullName = regForm.fullName || "VeloCity Rider";
      const phone = regForm.phone || "0000000000";
      getOrCreateProfile(fullName, email, phone)
        .then((profile) => {
          setUser(profile);
          closeAuthModal();
          toast.success(`Welcome, ${profile.fullName}! 🚴`);
        })
        .catch(() => {
          toast.error("Failed to load profile. Please try again.");
        })
        .finally(() => setIsSubmitting(false));
    }
  }, [
    loginStatus,
    identity,
    closeAuthModal,
    setUser,
    loginForm.email,
    regForm.fullName,
    regForm.phone,
  ]);

  if (!showAuthModal) return null;

  function validateEmail(email: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validatePhone(phone: string) {
    return /^\d{10}$/.test(phone);
  }

  function validateRegisterForm(): boolean {
    const errors: FormErrors = {};
    if (!regForm.fullName.trim()) errors.fullName = "Full name is required";
    if (!validateEmail(regForm.email))
      errors.email = "Enter a valid email address";
    if (!validatePhone(regForm.phone))
      errors.phone = "Enter a valid 10-digit phone number";
    if (regForm.password.length < 6)
      errors.password = "Password must be at least 6 characters";
    if (regForm.password !== regForm.confirmPassword)
      errors.confirmPassword = "Passwords do not match";
    setRegErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function validateLoginForm(): boolean {
    const errors: FormErrors = {};
    if (!validateEmail(loginForm.email))
      errors.email = "Enter a valid email address";
    if (!loginForm.password) errors.password = "Password is required";
    setLoginErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!validateRegisterForm()) return;
    setIsSubmitting(true);
    try {
      login();
    } catch {
      toast.error("Authentication failed. Please try again.");
      setIsSubmitting(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!validateLoginForm()) return;
    setIsSubmitting(true);
    try {
      login();
    } catch {
      toast.error("Authentication failed. Please try again.");
      setIsSubmitting(false);
    }
  }

  function fillDemo() {
    setLoginForm({ email: "demo@velocitybikes.in", password: "demo123" });
    setLoginErrors({});
  }

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === overlayRef.current) closeAuthModal();
      }}
      onKeyUp={(e) => {
        if (e.key === "Escape") closeAuthModal();
      }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
        aria-hidden="true"
      />

      {/* Modal */}
      <dialog
        open
        className="relative w-full max-w-md bg-card rounded-2xl shadow-elevated border border-border animate-scaleIn overflow-hidden p-0 m-0"
        aria-label="Authentication"
        data-ocid="auth-modal"
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <Bike className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <p className="font-display text-lg font-bold text-foreground">
                VeloCity Bikes
              </p>
              <p className="text-xs text-muted-foreground">
                Tri-City Smart Mobility
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            className="p-1.5 rounded-lg hover:bg-muted transition-smooth text-muted-foreground"
            aria-label="Close"
            data-ocid="btn-close-auth"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <Tabs
          value={authTab}
          onValueChange={(v) => openAuthModal(v as "login" | "register")}
          className="px-6 pb-6"
        >
          <TabsList className="w-full mb-5" data-ocid="auth-tabs">
            <TabsTrigger value="login" className="flex-1" data-ocid="tab-login">
              Log In
            </TabsTrigger>
            <TabsTrigger
              value="register"
              className="flex-1"
              data-ocid="tab-register"
            >
              Sign Up
            </TabsTrigger>
          </TabsList>

          {/* LOGIN TAB */}
          <TabsContent value="login">
            <form onSubmit={handleLogin} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="login-email">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  placeholder="you@example.com"
                  value={loginForm.email}
                  onChange={(e) =>
                    setLoginForm((f) => ({ ...f, email: e.target.value }))
                  }
                  onBlur={() => {
                    if (!validateEmail(loginForm.email))
                      setLoginErrors((e) => ({
                        ...e,
                        email: "Enter a valid email address",
                      }));
                    else setLoginErrors((e) => ({ ...e, email: undefined }));
                  }}
                  className={cn(loginErrors.email && "border-destructive")}
                  data-ocid="input-login-email"
                />
                {loginErrors.email && (
                  <p className="text-xs text-destructive">
                    {loginErrors.email}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="login-password">Password</Label>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPw ? "text" : "password"}
                    placeholder="••••••••"
                    value={loginForm.password}
                    onChange={(e) =>
                      setLoginForm((f) => ({ ...f, password: e.target.value }))
                    }
                    className={cn(
                      "pr-10",
                      loginErrors.password && "border-destructive",
                    )}
                    data-ocid="input-login-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-smooth"
                    aria-label={showPw ? "Hide password" : "Show password"}
                  >
                    {showPw ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {loginErrors.password && (
                  <p className="text-xs text-destructive">
                    {loginErrors.password}
                  </p>
                )}
              </div>
              <Button
                type="button"
                variant="outline"
                className="w-full text-sm"
                onClick={fillDemo}
                data-ocid="btn-demo-login"
              >
                Use Demo Account
              </Button>
              <Button
                type="submit"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                disabled={isSubmitting || loginStatus === "logging-in"}
                data-ocid="btn-submit-login"
              >
                {isSubmitting || loginStatus === "logging-in" ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  "Log In with Internet Identity"
                )}
              </Button>
            </form>
          </TabsContent>

          {/* REGISTER TAB */}
          <TabsContent value="register">
            <form onSubmit={handleRegister} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="reg-name">Full Name</Label>
                <Input
                  id="reg-name"
                  type="text"
                  placeholder="Arjun Sharma"
                  value={regForm.fullName}
                  onChange={(e) =>
                    setRegForm((f) => ({ ...f, fullName: e.target.value }))
                  }
                  onBlur={() => {
                    if (!regForm.fullName.trim())
                      setRegErrors((e) => ({
                        ...e,
                        fullName: "Full name is required",
                      }));
                    else setRegErrors((e) => ({ ...e, fullName: undefined }));
                  }}
                  className={cn(regErrors.fullName && "border-destructive")}
                  data-ocid="input-reg-name"
                />
                {regErrors.fullName && (
                  <p className="text-xs text-destructive">
                    {regErrors.fullName}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-email">Email</Label>
                <Input
                  id="reg-email"
                  type="email"
                  placeholder="arjun@example.com"
                  value={regForm.email}
                  onChange={(e) =>
                    setRegForm((f) => ({ ...f, email: e.target.value }))
                  }
                  onBlur={() => {
                    if (!validateEmail(regForm.email))
                      setRegErrors((e) => ({
                        ...e,
                        email: "Enter a valid email address",
                      }));
                    else setRegErrors((e) => ({ ...e, email: undefined }));
                  }}
                  className={cn(regErrors.email && "border-destructive")}
                  data-ocid="input-reg-email"
                />
                {regErrors.email && (
                  <p className="text-xs text-destructive">{regErrors.email}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-phone">Phone Number</Label>
                <Input
                  id="reg-phone"
                  type="tel"
                  placeholder="9876543210"
                  value={regForm.phone}
                  onChange={(e) =>
                    setRegForm((f) => ({
                      ...f,
                      phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                    }))
                  }
                  onBlur={() => {
                    if (!validatePhone(regForm.phone))
                      setRegErrors((e) => ({
                        ...e,
                        phone: "Enter a valid 10-digit phone number",
                      }));
                    else setRegErrors((e) => ({ ...e, phone: undefined }));
                  }}
                  className={cn(regErrors.phone && "border-destructive")}
                  data-ocid="input-reg-phone"
                />
                {regErrors.phone && (
                  <p className="text-xs text-destructive">{regErrors.phone}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-password">Password</Label>
                <div className="relative">
                  <Input
                    id="reg-password"
                    type={showPw ? "text" : "password"}
                    placeholder="Min. 6 characters"
                    value={regForm.password}
                    onChange={(e) =>
                      setRegForm((f) => ({ ...f, password: e.target.value }))
                    }
                    onBlur={() => {
                      if (regForm.password.length < 6)
                        setRegErrors((e) => ({
                          ...e,
                          password: "Password must be at least 6 characters",
                        }));
                      else setRegErrors((e) => ({ ...e, password: undefined }));
                    }}
                    className={cn(
                      "pr-10",
                      regErrors.password && "border-destructive",
                    )}
                    data-ocid="input-reg-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-smooth"
                    aria-label={showPw ? "Hide password" : "Show password"}
                  >
                    {showPw ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {regErrors.password && (
                  <p className="text-xs text-destructive">
                    {regErrors.password}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-confirm-password">Confirm Password</Label>
                <div className="relative">
                  <Input
                    id="reg-confirm-password"
                    type={showConfirmPw ? "text" : "password"}
                    placeholder="Repeat your password"
                    value={regForm.confirmPassword}
                    onChange={(e) =>
                      setRegForm((f) => ({
                        ...f,
                        confirmPassword: e.target.value,
                      }))
                    }
                    onBlur={() => {
                      if (regForm.password !== regForm.confirmPassword)
                        setRegErrors((e) => ({
                          ...e,
                          confirmPassword: "Passwords do not match",
                        }));
                      else
                        setRegErrors((e) => ({
                          ...e,
                          confirmPassword: undefined,
                        }));
                    }}
                    className={cn(
                      "pr-10",
                      regErrors.confirmPassword && "border-destructive",
                    )}
                    data-ocid="input-reg-confirm-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPw((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-smooth"
                    aria-label={
                      showConfirmPw ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPw ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {regErrors.confirmPassword && (
                  <p className="text-xs text-destructive">
                    {regErrors.confirmPassword}
                  </p>
                )}
              </div>
              <Button
                type="submit"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                disabled={isSubmitting || loginStatus === "logging-in"}
                data-ocid="btn-submit-register"
              >
                {isSubmitting || loginStatus === "logging-in" ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  "Create Account"
                )}
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <p className="px-6 pb-5 text-center text-xs text-muted-foreground">
          Secured by Internet Identity · No passwords stored
        </p>
      </dialog>
    </div>
  );
}
