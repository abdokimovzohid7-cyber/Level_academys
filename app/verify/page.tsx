"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Download,
  FileDown,
  Moon,
  QrCode,
  Search,
  Share2,
  ShieldCheck,
  Sun,
} from "lucide-react";
import {
  GlobalSearchControl,
  HeaderProfileControl,
  NotificationBellControl,
  useStickyHeaderScrolled,
} from "@/app/components/HeaderProfileMenu";
import { CourseCertificate } from "@/lib/academy-data";
import {
  downloadCertificatePdf,
  downloadCertificatePng,
  shareOrCopyCertificateLink,
} from "@/lib/certificate-export";
import { verifyCertificateByCode } from "@/lib/firebase-sync";

function formatUzDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("uz-UZ", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return new Date().toLocaleDateString("uz-UZ");
  }
}

function VerifyPortalContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialCode = searchParams.get("code") ?? "";

  const [theme, setTheme] = useState<"light" | "dark">("light");
  const isScrolled = useStickyHeaderScrolled();

  const [codeInput, setCodeInput] = useState(initialCode);
  const [checking, setChecking] = useState(false);
  const [checkedCode, setCheckedCode] = useState("");
  const [result, setResult] = useState<{
    status: "idle" | "verified" | "not_found";
    source: "cloud" | "local" | null;
    certificate: CourseCertificate | null;
  }>({
    status: "idle",
    source: null,
    certificate: null,
  });
  const [qrPreview, setQrPreview] = useState("");
  const [exportState, setExportState] = useState<"idle" | "png" | "pdf">("idle");
  const [shareLabel, setShareLabel] = useState("");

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

  const runVerification = useCallback(async (rawCode: string) => {
    const clean = rawCode
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, "")
      .slice(0, 40);
    setCheckedCode(clean);
    if (clean.length < 4) {
      setResult({ status: "not_found", source: null, certificate: null });
      setQrPreview("");
      return;
    }
    setChecking(true);
    try {
      const res = await verifyCertificateByCode(clean);
      setResult({
        status: res.status,
        source: res.source,
        certificate: res.certificate,
      });
      if (res.status === "verified" && res.certificate) {
        const origin =
          typeof window !== "undefined" ? window.location.origin : "";
        const url = `${origin}/verify?code=${encodeURIComponent(
          res.certificate.certificateCode,
        )}`;
        const qr = await QRCode.toDataURL(url, {
          width: 200,
          margin: 1,
          color: { dark: "#0A192F", light: "#FFFFFF" },
        }).catch(() => "");
        setQrPreview(qr);
      } else {
        setQrPreview("");
      }
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode.trim().length >= 4) {
      setCodeInput(initialCode.trim().toUpperCase());
      runVerification(initialCode);
    }
  }, [initialCode, runVerification]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = codeInput
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, "");
    if (!clean) return;
    router.replace(`/verify?code=${encodeURIComponent(clean)}`);
    runVerification(clean);
  };

  return (
    <main className="portal-shell verify-shell">
      <div className="site-background" aria-hidden="true" />

      <header
        className={`site-header portal-header ${isScrolled ? "is-scrolled" : ""}`}
      >
        <div className="portal-header-left">
          <Link
            className="brand level-brand"
            href="/"
            aria-label="LEVEL Academy boş sahifasi"
          >
            <img
              className="level-logo-image"
              src="/images/level-academy-logo.png"
              alt="LEVEL Academy"
            />
          </Link>
          <Link href="/" className="portal-back-link auth-animated-btn">
            <ArrowLeft size={16} className="btn-icon-back" /> Boş sahifa
          </Link>
        </div>

        <div className="portal-header-right">
          <GlobalSearchControl />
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

          <NotificationBellControl />

          <HeaderProfileControl theme={theme} onToggleTheme={toggleTheme} />
        </div>
      </header>

      <section className="verify-container section-wrap">
        <div className="verify-hero-card">
          <span className="section-kicker">
            <QrCode size={14} /> RASMIY SERTIFIKAT TEKŞIRUVI
          </span>
          <h1>Sertifikat haqiqiyligini tekşiriş</h1>
          <p>
            Sertifikatda körsatilgan noyob kodni (masalan:{" "}
            <code>LVL-2026-XXXXXX</code>) kiriting yoki sertifikatdagi QR kodni
            skanerlang — tizim rasmiy bazadan darhol tasdiqlaydi.
          </p>

          <form className="verify-search-form" onSubmit={handleSubmit}>
            <div className="verify-input-wrap">
              <Search size={18} className="verify-input-icon" />
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="Sertifikat kodini kiriting (LVL-2026-...)"
                maxLength={40}
                aria-label="Sertifikat kodi"
              />
            </div>
            <button
              type="submit"
              disabled={checking}
              className="button-primary auth-animated-btn"
            >
              {checking ? "Tekşirilmoqda..." : "Tekşiriş"}
              <ArrowRight size={15} />
            </button>
          </form>
        </div>

        {result.status === "verified" && result.certificate && (
          <article className="verify-result-card is-verified">
            <div className="verify-status-banner is-valid">
              <ShieldCheck size={22} />
              <div>
                <strong>Sertifikat haqiqiy va rasman tasdiqlangan</strong>
                <small>
                  LEVEL Academy elektron reestri orqali tasdiqlandi
                  {result.source === "cloud" ? " (Markaziy baza)" : ""}
                </small>
              </div>
            </div>

            <div className="verify-cert-details-grid">
              <div className="verify-cert-info">
                <div className="verify-cert-badge">
                  <Award size={18} />
                  <span>{result.certificate.certificateCode}</span>
                </div>

                <h2>{result.certificate.studentName}</h2>
                <p className="verify-course-line">
                  <strong>“{result.certificate.courseTitle}”</strong> kursi
                  barcha darslari va 20 talik yakuniy testlarini muvaffaqiyatli
                  tamomladi.
                </p>

                <div className="verify-metrics-row">
                  <div className="verify-metric-item">
                    <small>Tugallangan darslar</small>
                    <strong>
                      <CheckCircle2 size={15} />{" "}
                      {result.certificate.completedLessons}/
                      {result.certificate.totalLessons}
                    </strong>
                  </div>
                  <div className="verify-metric-item">
                    <small>Örtaça test natijasi</small>
                    <strong>{result.certificate.averageScore}%</strong>
                  </div>
                  <div className="verify-metric-item">
                    <small>Berilgan sana</small>
                    <strong>{formatUzDate(result.certificate.issuedAt)}</strong>
                  </div>
                </div>

                <div className="verify-actions-row">
                  <button
                    type="button"
                    disabled={exportState !== "idle"}
                    className="button-primary auth-animated-btn"
                    onClick={async () => {
                      if (!result.certificate) return;
                      setExportState("pdf");
                      try {
                        await downloadCertificatePdf(result.certificate, qrPreview);
                      } finally {
                        setExportState("idle");
                      }
                    }}
                  >
                    <FileDown size={15} />{" "}
                    {exportState === "pdf" ? "Tayyorlanmoqda..." : "PDF yuklab oliş"}
                  </button>
                  <button
                    type="button"
                    disabled={exportState !== "idle"}
                    className="header-login auth-animated-btn"
                    onClick={async () => {
                      if (!result.certificate) return;
                      setExportState("png");
                      try {
                        await downloadCertificatePng(result.certificate, qrPreview);
                      } finally {
                        setExportState("idle");
                      }
                    }}
                  >
                    <Download size={15} />{" "}
                    {exportState === "png" ? "Tayyorlanmoqda..." : "PNG yuklab oliş"}
                  </button>
                  <button
                    type="button"
                    className="header-login auth-animated-btn"
                    onClick={async () => {
                      if (!result.certificate) return;
                      const outcome = await shareOrCopyCertificateLink(
                        result.certificate,
                      );
                      if (outcome !== "failed") {
                        setShareLabel(
                          outcome === "shared" ? "Ulashildi!" : "Nusxalandi!",
                        );
                        setTimeout(() => setShareLabel(""), 2200);
                      }
                    }}
                  >
                    {shareLabel ? <Check size={15} /> : <Share2 size={15} />}{" "}
                    {shareLabel || "Ulashiş"}
                  </button>
                  <Link
                    href={`/courses/${result.certificate.courseId}`}
                    className="header-login auth-animated-btn"
                  >
                    Kurs dasturini köriş <ArrowRight size={15} />
                  </Link>
                </div>
              </div>

              {qrPreview && (
                <div className="verify-qr-aside">
                  <img
                    src={qrPreview}
                    alt={`QR kod ${result.certificate.certificateCode}`}
                  />
                  <span>Elektron tasdiq QR</span>
                </div>
              )}
            </div>
          </article>
        )}

        {result.status === "not_found" && (
          <article className="verify-result-card is-invalid">
            <div className="verify-status-banner is-invalid">
              <AlertTriangle size={22} />
              <div>
                <strong>Sertifikat topilmadi</strong>
                <small>
                  “{checkedCode || codeInput}” kodi böyiça rasmiy reestrda
                  ma’lumot mavjud emas. Kodni töğri kiritganingizni tekşiring.
                </small>
              </div>
            </div>
          </article>
        )}
      </section>
    </main>
  );
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="portal-loading">Sertifikat tekşiruv sahifasi yuklanmoqda...</div>
      }
    >
      <VerifyPortalContent />
    </Suspense>
  );
}
