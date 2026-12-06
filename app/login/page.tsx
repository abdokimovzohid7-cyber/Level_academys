"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
  UserCheck,
} from "lucide-react";
import AuthPromoShowcase from "@/app/components/AuthPromoShowcase";
import { useStickyHeaderScrolled } from "@/app/components/HeaderProfileMenu";
import { savePortalUser } from "@/lib/academy-data";
import { isGoogleAdminEmail, signInPortalEmail, signInWithGooglePopup } from "@/lib/firebase-client";
import {
  syncAllCatalogToFirestore,
  syncPublicCatalogFromFirestore,
  upsertFirebaseUserProfile,
} from "@/lib/firebase-sync";

function googleAuthMessage(error: unknown): string {
  const code = error && typeof error === "object" && "code" in error
    ? String((error as { code?: string }).code ?? "")
    : "";
  if (code.includes("unauthorized-domain")) return "Bu sayt domeni Firebase’da ruxsat etilmagan. Firebase Console → Authentication → Settings → Authorized domains bo‘limiga level-academy-s01m.onrender.com domenini qo‘shing.";
  if (code.includes("operation-not-allowed")) return "Firebase’da Google orqali kirish yoqilmagan. Authentication → Sign-in method bo‘limida Google provayderini yoqing.";
  if (code.includes("popup-blocked") || code.includes("web-storage-unsupported")) return "Google oynasi brauzer tomonidan bloklandi. Saytni Chrome’da ochib, popup oynalariga ruxsat bering.";
  if (code.includes("popup-closed-by-user") || code.includes("cancelled-popup-request")) return "Google kirish oynasi yopildi. Qaytadan urinib ko‘ring.";
  if (code.includes("network-request-failed")) return "Internet aloqasi uzildi. Ulanishni tekshirib, qayta urinib ko‘ring.";
  if (code.includes("account-exists-with-different-credential")) return "Bu email boshqa kirish usuli bilan ro‘yxatdan o‘tgan. Avval o‘sha usul orqali kiring.";
  return "Google orqali kirish amalga oshmadi. Firebase sozlamalari va internet aloqasini tekshiring.";
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefillContact = searchParams.get("contact") ?? "";
  const roleParam = searchParams.get("role");
  const nextParam = searchParams.get("next");

  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [role, setRole] = useState<"student" | "instructor">(
    roleParam === "instructor" ? "instructor" : "student",
  );
  const [targetPanel, setTargetPanel] = useState<"/admin" | "/portal">(
    nextParam === "/portal" ? "/portal" : "/admin",
  );
  const [identifier, setIdentifier] = useState(prefillContact);
  const [adminLogin, setAdminLogin] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isNotFound, setIsNotFound] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isScrolled = useStickyHeaderScrolled();

  const [adminStatus, setAdminStatus] = useState<{
    loaded: boolean;
    configured: boolean;
    claimed: boolean;
  }>({ loaded: false, configured: false, claimed: false });

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("level-academy-theme");
    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    window.localStorage.setItem("level-academy-theme", theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    async function loadAdminStatus() {
      try {
        const res = await fetch("/api/auth/admin", { credentials: "same-origin" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          configured?: boolean;
          claimed?: boolean;
        };
        if (active) {
          setAdminStatus({
            loaded: true,
            configured: Boolean(data.configured),
            claimed: Boolean(data.claimed),
          });
        }
      } catch {
        if (active) {
          setAdminStatus((prev) => ({ ...prev, loaded: true }));
        }
      }
    }
    loadAdminStatus();
    return () => {
      active = false;
    };
  }, []);

  const toggleTheme = () =>
    setTheme((current) => (current === "light" ? "dark" : "light"));

  const needsAdminClaim =
    role === "instructor" &&
    adminStatus.loaded &&
    !adminStatus.configured &&
    !adminStatus.claimed;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsNotFound(false);
    setErrorMsg("");

    if (role === "student") {
      if (identifier.trim().length < 4) {
        setErrorMsg("Iltimos, email, telefon raqam yoki Telegram username kiriting.");
        return;
      }
      if (password.length < 1) {
        setErrorMsg("Parolni kiriting.");
        return;
      }

      setIsSubmitting(true);
      try {
        const firebaseUser = await signInPortalEmail(identifier.trim(), password);
        if (!firebaseUser.emailVerified) {
          setErrorMsg("Emailingiz hali tasdiqlanmagan. Pochtangizdagi LEVEL Academy havolasini ochib, keyin qayta kiring.");
          setIsSubmitting(false);
          return;
        }
        let pendingProfile: { email?: string; name?: string; contact?: string; courseId?: string; referredByCode?: string } | null = null;
        try {
          const rawPending = window.localStorage.getItem("level-academy-pending-profile");
          if (rawPending) {
            const parsed = JSON.parse(rawPending) as { email?: string; name?: string; contact?: string; courseId?: string; referredByCode?: string };
            if (parsed?.email?.toLowerCase() === (firebaseUser.email ?? "").toLowerCase()) {
              pendingProfile = parsed;
            }
          }
        } catch {
          pendingProfile = null;
        }
        const portalUser = await upsertFirebaseUserProfile(firebaseUser, pendingProfile ? {
          name: pendingProfile.name,
          contact: pendingProfile.contact,
          courseId: pendingProfile.courseId,
          referredByCode: pendingProfile.referredByCode,
        } : undefined);
        if (pendingProfile) window.localStorage.removeItem("level-academy-pending-profile");
        savePortalUser(portalUser);
        await syncPublicCatalogFromFirestore();
        router.push("/profile");
      } catch (err) {
        const code = err && typeof err === "object" && "code" in err
          ? String((err as { code?: string }).code)
          : "";
        if (code.includes("user-not-found") || code.includes("invalid-credential") || code.includes("wrong-password")) {
          setErrorMsg("Email yoki parol noto‘g‘ri. Ma’lumotlarni tekshirib qayta urinib ko‘ring.");
        } else if (code.includes("too-many-requests")) {
          setErrorMsg("Urinishlar ko‘payib ketdi. Birozdan keyin qayta urinib ko‘ring.");
        } else {
          setErrorMsg("Hisobga kirishda xatolik yuz berdi. Internet va ma’lumotlarni tekshiring.");
        }
        setIsSubmitting(false);
      }
      return;
    }

    // Instructor / Admin verification via server-side API
    if (adminLogin.trim().length < 3) {
      setErrorMsg("Iltimos, Admin loginni kiriting.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Admin paroli kamida 6 ta belgidan iborat bölişi kerak.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          action: needsAdminClaim ? "claim" : "verify",
          login: adminLogin.trim(),
          password,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        displayLogin?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setErrorMsg(data.error ?? "Admin login yoki parol notöğri.");
        setIsSubmitting(false);
        return;
      }

      savePortalUser({
        name: data.displayLogin ?? adminLogin.trim(),
        contact: data.displayLogin ?? adminLogin.trim(),
        role: "instructor",
        avatarTheme: "cobalt",
      });
      router.push(targetPanel);
    } catch {
      setErrorMsg("Server bilan boğlanişda xatolik yuz berdi. Qaytadan urinib köring.");
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg("");
    setIsNotFound(false);
    setIsSubmitting(true);
    try {
      const fbUser = await signInWithGooglePopup();
      const portalUser = await upsertFirebaseUserProfile(fbUser);
      await syncPublicCatalogFromFirestore();

      if (isGoogleAdminEmail(fbUser.email) || portalUser.role === "instructor") {
        try {
          await syncAllCatalogToFirestore();
        } catch {
          // Non-fatal if batch sync fails on login
        }
        router.push(targetPanel);
      } else {
        router.push("/profile");
      }
    } catch (err) {
      console.error("Google sign-in failed:", err);
      setErrorMsg(googleAuthMessage(err));
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-shell">
      <div className="site-background" aria-hidden="true" />

      <header className={`site-header auth-header ${isScrolled ? "is-scrolled" : ""}`}>
        <div className="auth-header-left">
          <Link className="brand level-brand" href="/" aria-label="LEVEL Academy boş sahifasi">
            <img
              className="level-logo-image"
              src="/images/level-academy-logo.png"
              alt="LEVEL Academy"
            />
          </Link>
          <Link href="/" className="portal-back-link auth-animated-btn">
            <ArrowLeft size={16} className="btn-icon-back" /> Boş sahifaga qaytiş
          </Link>
        </div>

        <div className="auth-header-right">
          <button
            className="theme-toggle auth-animated-icon-btn"
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "light" ? "Tungi rejimga ötiş" : "Kunduzgi rejimga ötiş"
            }
          >
            {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
          </button>
          <Link href="/register" className="header-login auth-animated-btn">
            Röyxatdan ötiş <ArrowRight size={15} className="btn-icon-shift" />
          </Link>
        </div>
      </header>

      <div className="auth-stage">
        <div className="auth-grid">
          <AuthPromoShowcase mode="login" />

          <form className="auth-form-card" onSubmit={handleSubmit} noValidate>
            <div className="auth-form-head">
              <span className="section-kicker">01 / HISOBGA KIRIŞ</span>
              <h1>Xuş kelibsiz</h1>
              <p>
                {role === "student"
                  ? "Email, telefon raqam yoki Telegram hamda parolingiz bilan şaxsiy kabinetingizga kiring."
                  : "Ustoz / Admin paneliga faqat maxsus login va parol bilan kiriladi."}
              </p>
            </div>

            <div className="enroll-field">
              <span>Kiriş rolini tanlang</span>
              <div className="portal-role-cards">
                <button
                  type="button"
                  className={`auth-animated-role ${role === "student" ? "is-active" : ""}`}
                  onClick={() => {
                    setRole("student");
                    setErrorMsg("");
                    setIsNotFound(false);
                  }}
                >
                  <GraduationCap size={18} className="role-card-icon" />
                  <div>
                    <strong>Öquvçi</strong>
                    <small>Darslar va 20 talik testlar</small>
                  </div>
                </button>
                <button
                  type="button"
                  className={`auth-animated-role ${role === "instructor" ? "is-active" : ""}`}
                  onClick={() => {
                    setRole("instructor");
                    setErrorMsg("");
                    setIsNotFound(false);
                  }}
                >
                  <UserCheck size={18} className="role-card-icon" />
                  <div>
                    <strong>Admin / Ustoz</strong>
                    <small>Alohida Admin va Ustoz paneli</small>
                  </div>
                </button>
              </div>
            </div>

            {role === "instructor" && (
              <div className="enroll-field">
                <span>Qaysi panelga kirasiz?</span>
                <div className="portal-role-cards">
                  <button
                    type="button"
                    className={`auth-animated-role ${targetPanel === "/admin" ? "is-active" : ""}`}
                    onClick={() => setTargetPanel("/admin")}
                  >
                    <ShieldCheck size={17} className="role-card-icon" />
                    <div>
                      <strong>Admin paneli</strong>
                      <small>Kurslar, Hisoblar, Tölovlar</small>
                    </div>
                  </button>
                  <button
                    type="button"
                    className={`auth-animated-role ${targetPanel === "/portal" ? "is-active" : ""}`}
                    onClick={() => setTargetPanel("/portal")}
                  >
                    <UserCheck size={17} className="role-card-icon" />
                    <div>
                      <strong>Ustoz paneli</strong>
                      <small>Videodars va 20 test yuklaş</small>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {role === "student" ? (
              <label className="enroll-field">
                <span>Email, telefon raqam yoki Telegram</span>
                <div className="auth-input-icon-wrap">
                  <Mail size={16} className="auth-field-icon" aria-hidden="true" />
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      setErrorMsg("");
                      setIsNotFound(false);
                    }}
                    placeholder="email@gmail.com, +998 90... yoki @username"
                    autoComplete="username"
                    required
                  />
                </div>
              </label>
            ) : (
              <>
                {needsAdminClaim && (
                  <div className="auth-claim-banner">
                    <KeyRound size={16} />
                    <span>
                      Birinçi marta faollaştiriş: Ustoz / Admin login va parolingizni
                      kiriting — şundan söng panel faqat şu ma’lumotlar bilan oçiladi.
                    </span>
                  </div>
                )}

                <label className="enroll-field">
                  <span>Admin login</span>
                  <div className="auth-input-icon-wrap">
                    <ShieldCheck size={16} className="auth-field-icon" aria-hidden="true" />
                    <input
                      type="text"
                      value={adminLogin}
                      onChange={(e) => {
                        setAdminLogin(e.target.value);
                        setErrorMsg("");
                      }}
                      placeholder="Admin loginini kiriting"
                      autoComplete="username"
                      required
                    />
                  </div>
                </label>
              </>
            )}

            <label className="enroll-field">
              <span>{needsAdminClaim ? "Admin parolini yarating" : "Parol"}</span>
              <div className="auth-password-wrap auth-input-icon-wrap">
                <Lock size={16} className="auth-field-icon" aria-hidden="true" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMsg("");
                  }}
                  placeholder="Parolingizni kiriting"
                  autoComplete={needsAdminClaim ? "new-password" : "current-password"}
                  required
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Parolni yaşiriş" : "Parolni körsatiş"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            {errorMsg && (
              <div className="auth-error-box" role="alert">
                <p>{errorMsg}</p>
                {isNotFound && role === "student" && (
                  <Link
                    href={
                      identifier.trim()
                        ? identifier.includes("@")
                          ? `/register?email=${encodeURIComponent(identifier.trim())}`
                          : `/register?contact=${encodeURIComponent(identifier.trim())}`
                        : "/register"
                    }
                    className="auth-error-link"
                  >
                    Röyxatdan ötiş sahifasiga ötiş <ArrowRight size={14} />
                  </Link>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="button-primary auth-submit-btn auth-animated-btn"
            >
              <LogIn size={17} className="btn-icon-pop" />
              {needsAdminClaim
                ? "Admin hisobini faollaştiriş va kiriş"
                : role === "instructor"
                  ? targetPanel === "/admin"
                    ? "Admin paneliga kiriş"
                    : "Ustoz paneliga kiriş"
                  : "Hisobga kiriş"}
              <ArrowRight size={17} className="btn-icon-shift" />
            </button>

            <div className="auth-divider-or">
              <span>yoki</span>
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              className="google-auth-btn auth-animated-btn"
              onClick={handleGoogleSignIn}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              Google bilan davom etiş
            </button>

            {role === "student" && (
              <div className="auth-switch-foot">
                <span>Hali hisobingiz yöqmi?</span>
                <Link
                  href={
                    identifier.trim()
                      ? identifier.includes("@")
                        ? `/register?email=${encodeURIComponent(identifier.trim())}`
                        : `/register?contact=${encodeURIComponent(identifier.trim())}`
                      : "/register"
                  }
                  className="auth-inline-arrow-link"
                >
                  Röyxatdan ötiş <ArrowRight size={14} />
                </Link>
              </div>
            )}
          </form>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginContent />
    </Suspense>
  );
}
