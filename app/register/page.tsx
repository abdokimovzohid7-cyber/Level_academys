"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Gift,
  Lock,
  Mail,
  Moon,
  Phone,
  ShieldCheck,
  Sun,
  User,
  UserPlus,
} from "lucide-react";
import AuthPromoShowcase from "@/app/components/AuthPromoShowcase";
import {
  HeaderProfileControl,
  useStickyHeaderScrolled,
} from "@/app/components/HeaderProfileMenu";
import {
  CourseId,
  isValidEmail,
  normalizeReferralCode,
  registerPortalAccount,
} from "@/lib/academy-data";
import { signInWithGooglePopup } from "@/lib/firebase-client";
import {
  syncPublicCatalogFromFirestore,
  upsertFirebaseUserProfile,
} from "@/lib/firebase-sync";
import { useAcademyCourses } from "@/lib/use-courses";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCourseParam = searchParams.get("course") as CourseId | null;
  const prefillContact = searchParams.get("contact") ?? "";
  const prefillEmail = searchParams.get("email") ?? "";
  const prefillRef = normalizeReferralCode(searchParams.get("ref") ?? "");

  const courses = useAcademyCourses();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState(prefillEmail);
  const [contact, setContact] = useState(prefillContact);
  const [courseId, setCourseId] = useState<CourseId>(
    initialCourseParam || "computer",
  );
  const [password, setPassword] = useState("");
  const [referralCode, setReferralCode] = useState(prefillRef);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const isScrolled = useStickyHeaderScrolled();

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

  const toggleTheme = () =>
    setTheme((current) => (current === "light" ? "dark" : "light"));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsDuplicate(false);

    if (fullName.trim().length < 2) {
      setErrorMsg("Iltimos, ism va familiyangizni töliq kiriting.");
      return;
    }
    if (!isValidEmail(email)) {
      setErrorMsg("Iltimos, töğri email manzilini kiriting (masalan: ism@gmail.com).");
      return;
    }
    if (contact.trim().length < 4) {
      setErrorMsg("Iltimos, telefon raqamingiz yoki Telegram username kiriting.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Parol kamida 6 ta belgidan iborat bölişi kerak.");
      return;
    }

    const res = registerPortalAccount({
      name: fullName.trim(),
      email: email.trim(),
      contact: contact.trim(),
      password,
      courseId,
      referredByCode: referralCode.trim() || undefined,
    });

    if (!res.ok) {
      setErrorMsg(res.error);
      setIsDuplicate(true);
      return;
    }

    setErrorMsg("");
    router.push("/");
  };

  const handleGoogleRegister = async () => {
    setErrorMsg("");
    setIsDuplicate(false);
    setIsGoogleLoading(true);
    try {
      const fbUser = await signInWithGooglePopup();
      await upsertFirebaseUserProfile(fbUser, {
        name: fullName.trim() || undefined,
        contact: contact.trim() || undefined,
        courseId,
        referredByCode: referralCode.trim() || undefined,
      });
      await syncPublicCatalogFromFirestore();
      router.push("/");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.includes("popup-closed-by-user")) {
        setErrorMsg("Google oynasi yopildi. Qaytadan urinib köring.");
      } else {
        setErrorMsg("Google orqali röyxatdan ötişda xatolik yuz berdi.");
      }
      setIsGoogleLoading(false);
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
          <HeaderProfileControl theme={theme} onToggleTheme={toggleTheme} />
        </div>
      </header>

      <div className="auth-stage">
        <div className="auth-grid">
          <AuthPromoShowcase mode="register" />

          <form className="auth-form-card" onSubmit={handleSubmit} noValidate>
            <div className="auth-form-head">
              <span className="section-kicker">02 / ÖQUVÇI RÖYXATDAN ÖTIŞI</span>
              <h1>Röyxatdan ötiş</h1>
              <p>
                Şaxsiy hisobingizni yarating — röyxatdan ötgaç darhol boş
                sahifaga ötasiz.
              </p>
            </div>

            <label className="enroll-field">
              <span>Ism va familiyangiz</span>
              <div className="auth-input-icon-wrap">
                <User size={16} className="auth-field-icon" aria-hidden="true" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setErrorMsg("");
                  }}
                  placeholder="Masalan: Azizbek Karimov"
                  autoComplete="name"
                  required
                />
              </div>
            </label>

            <div className="auth-fields-two">
              <label className="enroll-field">
                <span>Email manzilingiz</span>
                <div className="auth-input-icon-wrap">
                  <Mail size={16} className="auth-field-icon" aria-hidden="true" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrorMsg("");
                      setIsDuplicate(false);
                    }}
                    placeholder="ism@gmail.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </label>

              <label className="enroll-field">
                <span>Telefon raqam yoki Telegram</span>
                <div className="auth-input-icon-wrap">
                  <Phone size={16} className="auth-field-icon" aria-hidden="true" />
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => {
                      setContact(e.target.value);
                      setErrorMsg("");
                      setIsDuplicate(false);
                    }}
                    placeholder="+998 90 123 45 67"
                    autoComplete="tel"
                    required
                  />
                </div>
              </label>
            </div>

            <label className="enroll-field">
              <span>Yönalişni tanlang</span>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value as CourseId)}
              >
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.number}. {course.title}
                    {course.comingSoon ? " (Tez kunda)" : ""}
                  </option>
                ))}
              </select>
            </label>

            <label className="enroll-field">
              <span>Referal kodi (ixtiyoriy — 10% çegirma)</span>
              <div className="auth-input-icon-wrap">
                <Gift size={16} className="auth-field-icon" aria-hidden="true" />
                <input
                  type="text"
                  value={referralCode}
                  onChange={(e) => {
                    setReferralCode(e.target.value.toUpperCase());
                  }}
                  placeholder="Masalan: LVL-AZIZ-1024"
                  maxLength={24}
                />
              </div>
            </label>

            <label className="enroll-field">
              <span>Parol yarating</span>
              <div className="auth-password-wrap auth-input-icon-wrap">
                <Lock size={16} className="auth-field-icon" aria-hidden="true" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMsg("");
                  }}
                  placeholder="Kamida 6 ta belgi"
                  autoComplete="new-password"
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
                {isDuplicate && (
                  <Link
                    href={
                      email.trim() || contact.trim()
                        ? `/login?contact=${encodeURIComponent(
                            email.trim() || contact.trim(),
                          )}`
                        : "/login"
                    }
                    className="auth-error-link"
                  >
                    Kiriş sahifasiga ötiş <ArrowRight size={14} />
                  </Link>
                )}
              </div>
            )}

            <button
              type="submit"
              className="button-primary auth-submit-btn auth-animated-btn"
            >
              <UserPlus size={17} className="btn-icon-pop" />
              Röyxatdan ötiş
              <ArrowRight size={17} className="btn-icon-shift" />
            </button>

            <div className="auth-divider-or">
              <span>yoki</span>
            </div>

            <button
              type="button"
              disabled={isGoogleLoading}
              className="google-auth-btn auth-animated-btn"
              onClick={handleGoogleRegister}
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
              {isGoogleLoading ? "Ulanmoqda..." : "Google bilan röyxatdan ötiş"}
            </button>

            <div className="auth-switch-foot">
              <span>Allaqaçon hisobingiz bormi?</span>
              <Link
                href={
                  email.trim() || contact.trim()
                    ? `/login?contact=${encodeURIComponent(
                        email.trim() || contact.trim(),
                      )}`
                    : "/login"
                }
                className="auth-inline-arrow-link"
              >
                Hisobga kiriş <ArrowRight size={14} />
              </Link>
            </div>

            <div className="auth-admin-notice">
              <ShieldCheck size={15} />
              <span>
                Ustoz / Admin paneliga faqat login va parol bilan{" "}
                <Link href="/login?role=instructor">Kiriş sahifasidan</Link> kiriladi.
              </span>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterContent />
    </Suspense>
  );
}
