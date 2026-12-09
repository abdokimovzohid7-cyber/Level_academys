"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Menu,
  X,
  Sparkles,
  Star,
  Trophy,
  Zap,
  Award,
  Sun,
  Moon,
  Monitor,
  FileSpreadsheet,
  Gift,
  BrainCircuit,
  Languages,
  Car,
  Code2,
  Server,
  BookOpen,
  Palette,
  Briefcase,
  Search,
  PlayCircle,
  Building2,
  Check,
  Layers,
  Users,
  CheckCircle2,
} from "lucide-react";
import {
  CorporateRequestRecord,
  CourseBundleRecord,
  CourseInfo,
  computeBundlePricing,
  computeCourseRatingStats,
  formatSom,
  getCorporateDiscountPercent,
  loadPortalLessons,
  parsePriceValue,
  savePortalUser,
} from "@/lib/academy-data";
import { auth } from "@/lib/firebase-client";
import { submitCorporateRequestToFirestore } from "@/lib/firebase-sync";
import {
  useAcademyCourses,
  useCourseBundles,
  useCourseReviews,
  usePortalLessons,
} from "@/lib/use-courses";
import CourseModal from "@/app/components/CourseModal";
import {
  GlobalSearchControl,
  HeaderProfileControl,
  NotificationBellControl,
  usePortalAuthState,
  useStickyHeaderScrolled,
} from "@/app/components/HeaderProfileMenu";

const COURSE_ICONS: Record<string, typeof Monitor> = {
  computer: Monitor,
  office: FileSpreadsheet,
  ai: BrainCircuit,
  english: Languages,
  traffic: Car,
  frontend: Code2,
  backend: Server,
  book: BookOpen,
  design: Palette,
  business: Briefcase,
};

export default function Home() {
  const router = useRouter();
  const courses = useAcademyCourses();
  const bundles = useCourseBundles();
  const lessons = usePortalLessons();
  const allReviews = useCourseReviews();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [searchQuery, setSearchQuery] = useState("");
  const [courseCarouselIndex, setCourseCarouselIndex] = useState(0);
  const [courseCarouselPaused, setCourseCarouselPaused] = useState(false);
  const courseTouchStartX = useRef<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalCourse, setModalCourse] = useState<CourseInfo>(courses[0]);
  const [modalTab, setModalTab] = useState<"details" | "enroll">("details");
  const [corpOrgName, setCorpOrgName] = useState("");
  const [corpContactName, setCorpContactName] = useState("");
  const [corpContactPhone, setCorpContactPhone] = useState("");
  const [corpCourseId, setCorpCourseId] = useState("computer");
  const [corpSeats, setCorpSeats] = useState(10);
  const [corpModalOpen, setCorpModalOpen] = useState(false);
  const [corpNote, setCorpNote] = useState("");
  const [corpSubmitting, setCorpSubmitting] = useState(false);
  const [corpError, setCorpError] = useState("");
  const [corpSubmitted, setCorpSubmitted] =
    useState<CorporateRequestRecord | null>(null);
  const { user } = usePortalAuthState();
  const isScrolled = useStickyHeaderScrolled();

  const activeBundles = useMemo(
    () => bundles.filter((b) => b.active),
    [bundles],
  );

  const verifiedReviews = useMemo(
    () =>
      allReviews
        .filter((review) => review.verifiedPurchase && review.comment.trim().length > 0)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [allReviews],
  );
  const averageVerifiedRating = verifiedReviews.length
    ? (
        verifiedReviews.reduce((total, review) => total + review.rating, 0) /
        verifiedReviews.length
      ).toFixed(1)
    : "—";
  const readyLessonCount = lessons.filter((lesson) => lesson.status === "ready").length;

  const corpCourse =
    courses.find((c) => c.id === corpCourseId) ?? courses[0];
  const corpDiscountPercent = getCorporateDiscountPercent(corpSeats);
  const corpBaseUnitSom = parsePriceValue(corpCourse?.oneTimePrice ?? "290 000");
  const corpGrossSom = corpBaseUnitSom * Math.max(3, corpSeats);
  const corpFinalSom = Math.round(
    (corpGrossSom * (100 - corpDiscountPercent)) / 100,
  );
  const corpSavingsSom = Math.max(0, corpGrossSom - corpFinalSom);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredCourses = useMemo(() => {
    if (!normalizedQuery) return courses;
    return courses.filter((course) => {
      const textHit =
        course.title.toLowerCase().includes(normalizedQuery) ||
        course.description.toLowerCase().includes(normalizedQuery) ||
        course.tag.toLowerCase().includes(normalizedQuery) ||
        course.modules.some(
          (m) =>
            m.title.toLowerCase().includes(normalizedQuery) ||
            m.summary.toLowerCase().includes(normalizedQuery),
        );
      const lessonHit = lessons.some(
        (l) =>
          l.courseId === course.id &&
          (l.title.toLowerCase().includes(normalizedQuery) ||
            l.shortDescription.toLowerCase().includes(normalizedQuery)),
      );
      return textHit || lessonHit;
    });
  }, [courses, lessons, normalizedQuery]);

  const matchingLessons = useMemo(() => {
    if (normalizedQuery.length < 2) return [];
    return lessons
      .filter(
        (l) =>
          l.title.toLowerCase().includes(normalizedQuery) ||
          l.shortDescription.toLowerCase().includes(normalizedQuery),
      )
      .sort((a, b) => (a.status === b.status ? 0 : a.status === "ready" ? -1 : 1))
      .slice(0, 6);
  }, [lessons, normalizedQuery]);

  // Carousel is user-controlled to avoid background re-renders and preserve scroll performance.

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

  const openCourseModal = (
    course: CourseInfo,
    tab: "details" | "enroll" = "details",
  ) => {
    loadPortalLessons();
    setModalCourse(course);
    setModalTab(tab);
    setModalOpen(true);
    setMobileOpen(false);
  };

  return (
    <main id="top">
      <div className="site-background" aria-hidden="true" />
      <div className="announcement">
        <Sparkles size={14} /> Yangi avlod bilim olamiga xuş kelibsiz{" "}
        <ArrowRight size={14} />
      </div>

      <header className={`site-header ${isScrolled ? "is-scrolled" : ""}`}>
        <a
          className="brand level-brand"
          href="#top"
          aria-label="LEVEL Academy boş sahifasi"
        >
          <img
            className="level-logo-image"
            src="/images/level-academy-logo.png"
            alt="LEVEL Academy"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </a>

        <nav className="desktop-nav" aria-label="Asosiy navigatsiya">
          <a href="#about">Akademiya haqida</a>
          <a href="#courses">Kurslar</a>
          <a href="#bundles">Paketlar</a>
          <a href="#corporate">Korporativ</a>
          <a href="#join">Boğlaniş</a>
          <Link href="/teachers">Ustozlar</Link>
          <Link href="/help">Yordam</Link>
        </nav>

        <div className="header-actions">
          <GlobalSearchControl />

          <button
            className="theme-toggle auth-animated-icon-btn"
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "light"
                ? "Tungi rejimga ötiş"
                : "Kunduzgi rejimga ötiş"
            }
            title={theme === "light" ? "Tungi rejim" : "Kunduzgi rejim"}
          >
            {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
          </button>

          <NotificationBellControl />

          <HeaderProfileControl theme={theme} onToggleTheme={toggleTheme} />

          <button
            className="mobile-menu"
            type="button"
            aria-label={mobileOpen ? "Menyuni yopiş" : "Menyuni oçiş"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>

        <nav
          className={`mobile-nav ${mobileOpen ? "is-open" : ""}`}
          aria-hidden={!mobileOpen}
          aria-label="Mobil navigatsiya"
        >
          <a href="#about" onClick={() => setMobileOpen(false)}>
            Akademiya haqida
          </a>
          <a href="#courses" onClick={() => setMobileOpen(false)}>
            Kurslar
          </a>
          <a href="#bundles" onClick={() => setMobileOpen(false)}>
            Kurs paketlari
          </a>
          <a href="#corporate" onClick={() => setMobileOpen(false)}>
            Korporativ ta’lim
          </a>
          <a href="#join" onClick={() => setMobileOpen(false)}>
            Boğlaniş
          </a>
          <Link href="/teachers" onClick={() => setMobileOpen(false)}>Ustozlar</Link>
          <Link href="/help" onClick={() => setMobileOpen(false)}>Savol-javob</Link>
          <button
            className="mobile-theme-toggle"
            type="button"
            onClick={toggleTheme}
          >
            {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
            {theme === "light" ? "Tungi rejim" : "Kunduzgi rejim"}
          </button>
          {!user && (
            <>
              <Link
                className="mobile-nav-cta"
                href="/login"
                onClick={() => setMobileOpen(false)}
              >
                Kirish <ArrowRight size={15} />
              </Link>
              <Link
                className="mobile-nav-login"
                href="/register"
                onClick={() => setMobileOpen(false)}
              >
                Ro‘yxatdan o‘tish
              </Link>
            </>
          )}
          {user && (
            <>
              <Link
                className="mobile-nav-login"
                href="/profile/settings"
                onClick={() => setMobileOpen(false)}
              >
                Profil sozlamalari
              </Link>
              {user.role === "instructor" && (
                <>
                  <Link
                    className="mobile-nav-cta"
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                  >
                    Admin paneli <ArrowRight size={15} />
                  </Link>
                  <Link
                    className="mobile-nav-login"
                    href="/portal"
                    onClick={() => setMobileOpen(false)}
                  >
                    Ustoz paneli
                  </Link>
                </>
              )}
              <button
                type="button"
                className="mobile-nav-login"
                onClick={() => {
                  setMobileOpen(false);
                  if (user.role === "instructor") {
                    fetch("/api/auth/admin", {
                      method: "DELETE",
                      headers: { "X-Requested-With": "fetch" },
                      credentials: "same-origin",
                    }).catch(() => {});
                  }
                  savePortalUser(null);
                }}
              >
                Hisobdan çiqiş
              </button>
            </>
          )}
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" /> KELAJAK SARI BIRINÇI QADAM
          </div>
          <h1 className="hero-title-shine">
            BILIM SARI
            <br />
            <span>YANGI</span> <em>UFQLAR.</em>
          </h1>
          <p className="hero-description">
            Orzularingiz sari yöl oçadigan bilimlar, ilhomlantiruvçi ustozlar va
            siz kabi izlanuvçilar bilan birga rivojlaning.
          </p>
          <div className="hero-actions">
            <a className="button-primary" href="#courses">
              Kurslarni köriş <ArrowRight size={17} />
            </a>
            <a className="button-quiet" href="#about">
              <span className="play-icon">▶</span> Akademiya bilan tanişiş
            </a>
          </div>
          <div className="hero-proof">
            <div className="avatar-stack">
              <span>あ</span>
              <span>学</span>
              <span>夢</span>
              <b>+</b>
            </div>
            <div>
              <strong>Birgalikda örganamiz</strong>
              <small>Har bir qadam — yangi imkoniyat</small>
            </div>
          </div>
        </div>

        <div
          className="hero-art"
          aria-label="Anime-ilhomlantirilgan akademiya tasviri"
        >
          <div className="art-sun" />
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="floating-note note-top">
            <Sparkles size={15} /> KATTA ORZU QILING
          </div>
          <div className="floating-note note-bottom">
            <span className="note-star">✦</span> HIKOYAINGIZ — ÖZ OSMONINGIZ
          </div>
          <div className="art-stage">
            <svg
              className="character-outline-filter"
              aria-hidden="true"
              width="0"
              height="0"
              style={{ position: "absolute" }}
            >
              <defs>
                <filter
                  id="character-outline-stroke"
                  x="-20%"
                  y="-20%"
                  width="140%"
                  height="140%"
                  colorInterpolationFilters="sRGB"
                >
                  <feMorphology
                    in="SourceAlpha"
                    operator="dilate"
                    radius="2.2"
                    result="expandedAlpha"
                  />
                  <feComposite
                    in="expandedAlpha"
                    in2="SourceAlpha"
                    operator="out"
                    result="outerEdge"
                  />
                  <feFlood floodColor="#f2feff" result="coreColor" />
                  <feComposite
                    in="coreColor"
                    in2="outerEdge"
                    operator="in"
                    result="whiteCore"
                  />
                  <feFlood floodColor="#3be0ff" result="cyanGlowColor" />
                  <feComposite
                    in="cyanGlowColor"
                    in2="outerEdge"
                    operator="in"
                    result="cyanEdge"
                  />
                  <feGaussianBlur
                    in="cyanEdge"
                    stdDeviation="3.4"
                    result="softCyanGlow"
                  />
                  <feMerge>
                    <feMergeNode in="softCyanGlow" />
                    <feMergeNode in="whiteCore" />
                  </feMerge>
                </filter>
              </defs>
            </svg>

            <div className="stage-halo" />
            <div className="academy-building">
              <div className="building-roof" />
              <div className="building-top">
                <span />
                <span />
                <span />
              </div>
              <div className="building-body">
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className="building-door" />
            </div>

            <div className="hero-anime-wrap">
              <img
                className="hero-anime-image"
                src="/images/hero-anime.png"
                alt="LEVEL Academy anime qahramoni"
                loading="eager"
                fetchPriority="high"
                decoding="async"
              />
              <img
                className="hero-anime-edge-light"
                src="/images/hero-anime.png"
                alt=""
                aria-hidden="true"
                loading="eager"
                decoding="async"
              />
            </div>

            <div className="cloud cloud-left" />
            <div className="cloud cloud-right" />
            <div className="art-caption">
              <span>LEVEL</span>
              <small>OSMON SIZNIKI</small>
            </div>
          </div>
          <div className="art-index">ILLUSTRATION / 001</div>
        </div>

        <a href="#about" className="scroll-cue">
          <span>
            <ArrowDown size={15} />
          </span>{" "}
          PASTGA ÖTIB, KAŞF ETING
        </a>
      </section>

      <section className="intro section-wrap" id="about">
        <div className="section-kicker">01 / BIZNING FALSAFAMIZ</div>
        <div className="intro-content">
          <h2>
            Örganiş — bu
            <br />
            <span>öz olamingizni</span> yaratiş.
          </h2>
          <div className="intro-text">
            <p>
              Har bir katta hikoya kiçik bir qadamdan boşlanadi. Biz bu yölni
              ilhom, amaliy bilim va hamjamiyat yordamida osonlaştiramiz.
            </p>
            <a href="#experience" className="text-link">
              Akademiya haqida batafsil <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>

      <section className="courses section-wrap" id="courses">
        <div className="section-heading">
          <div>
            <div className="section-kicker">02 / ÖZ YÖLINGIZNI TOPING</div>
            <h2>
              Qaysi yöl <span>sizni çorlaydi?</span>
            </h2>
          </div>
          <button
            type="button"
            className="text-link course-all-btn"
            onClick={() => openCourseModal(courses[0], "details")}
          >
            Barça kurslar <ArrowRight size={16} />
          </button>
        </div>

        <div className="home-search-panel">
          <div className="home-search-input-wrap">
            <Search size={18} className="home-search-icon" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Kurs yoki dars mavzusini qidiring (masalan: Excel, Python, Grafik)..."
              aria-label="Kurslar va darslarni qidiriş"
            />
            {searchQuery && (
              <button
                type="button"
                className="home-search-clear"
                onClick={() => setSearchQuery("")}
                aria-label="Qidiruvni tozalaş"
              >
                <X size={15} />
              </button>
            )}
          </div>
          {normalizedQuery && (
            <div className="home-search-meta-row">
              <span>
                {filteredCourses.length} ta kurs
                {matchingLessons.length > 0
                  ? ` · ${matchingLessons.length} ta dars mavzusi topildi`
                  : ""}
              </span>
            </div>
          )}
          {matchingLessons.length > 0 && (
            <div className="home-search-lessons">
              {matchingLessons.map((lesson) => {
                const parentCourse = courses.find((c) => c.id === lesson.courseId);
                return (
                  <Link
                    key={lesson.id}
                    href={`/courses/${lesson.courseId}?lesson=${lesson.id}`}
                    className="home-search-lesson-chip"
                  >
                    <PlayCircle size={14} />
                    <span>
                      <strong>{lesson.title}</strong>
                      <small>{parentCourse?.title ?? lesson.courseId}</small>
                    </span>
                    <ArrowRight size={13} />
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {filteredCourses.length === 0 ? (
          <div className="home-search-empty">
            <Search size={26} />
            <h3>“{searchQuery.trim()}” böyiça kurs yoki dars topilmadi</h3>
            <p>
              Boşqa kalit söz kiriting yoki barça yönalişlarni qayta köriş uçun
              qidiruvni tozalang.
            </p>
            <button
              type="button"
              className="button-primary"
              onClick={() => setSearchQuery("")}
            >
              Barça kurslarni köriş
            </button>
          </div>
        ) : (
          <>
          <div
            className="course-grid course-carousel-stage"
            onPointerDown={(event) => {
              courseTouchStartX.current = event.clientX;
              setCourseCarouselPaused(true);
            }}
            onPointerUp={(event) => {
              const startX = courseTouchStartX.current;
              courseTouchStartX.current = null;
              setCourseCarouselPaused(false);
              if (startX === null || filteredCourses.length < 2) return;
              const deltaX = event.clientX - startX;
              if (Math.abs(deltaX) > 35) {
                setCourseCarouselIndex((current) => (current + (deltaX < 0 ? 1 : -1) + filteredCourses.length) % filteredCourses.length);
              }
            }}
            onPointerCancel={() => {
              courseTouchStartX.current = null;
              setCourseCarouselPaused(false);
            }}
          >
            {filteredCourses.map((course, courseIndex) => {
              const Icon =
                COURSE_ICONS[course.iconKey ?? course.id] ?? BookOpen;
              const lessonCount =
                course.duration.match(/(\d+)\s*ta\s*dars/i)?.[1] ??
                String(course.modules.length);
              const ratingStats = computeCourseRatingStats(course.id, allReviews);
              const count = filteredCourses.length;
              const offset = count
                ? ((courseIndex - courseCarouselIndex + count + Math.floor(count / 2)) % count) - Math.floor(count / 2)
                : 0;

              return (
                <article
                  className={`course-card course-carousel-card course-card-${course.number}${course.comingSoon ? " course-card-soon" : ""}`}
                  data-offset={offset}
                  key={course.number}
                  onClick={(event) => {
                    if (window.matchMedia("(max-width: 767px)").matches && offset !== 0) {
                      event.preventDefault();
                      setCourseCarouselIndex(courseIndex);
                    }
                  }}
                >
                  {course.comingSoon && (
                    <span className="course-ribbon" aria-label="Tez kunda">
                      TEZ KUNDA
                    </span>
                  )}
                  <Link
                    href={`/courses/${course.id}`}
                    className="course-card-trigger"
                    aria-label={`${course.title} — kurs tafsilotlarini köriş`}
                  >
                    <div className="course-card-top">
                      <span>
                        {course.number} <em className="course-top-label">/ YÖNALIŞ</em>
                      </span>
                      <span className="course-icon">
                        <Icon size={20} />
                      </span>
                    </div>
                    <div className="course-card-content">
                      <div className="course-tag-row">
                        <span className="course-tag">{course.tag}</span>
                        {ratingStats.count > 0 && (
                          <span
                            className="course-rating-pill"
                            aria-label={`Reyting ${ratingStats.average.toFixed(1)}, ${ratingStats.count} ta şarh`}
                          >
                            <Star size={12} /> {ratingStats.average.toFixed(1)}{" "}
                            <small>({ratingStats.count})</small>
                          </span>
                        )}
                      </div>
                      <div className="course-thumb-wrap">
                        <img
                          className="course-thumb"
                          src={course.image}
                          alt={course.title}
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                      <h3>{course.title}</h3>
                      <p>{course.description}</p>
                      <div className="course-card-facts">
                        <span><BookOpen size={14} /> {lessonCount} ta dars</span>
                        <span><Layers size={14} /> {course.level}</span>
                      </div>
                      <div className="course-card-outcome">
                        <strong>O‘quv natijasi:</strong> {course.outcomes[0]}
                      </div>
                      {course.id === "computer" && (
                        <div className="course-bonus-strip">
                          <span className="course-bonus-icon" aria-hidden="true">
                            <Gift size={13} />
                          </span>
                          <span className="course-bonus-label">
                            + Office dasturlari
                          </span>
                          <span className="course-bonus-free">BEPUL</span>
                        </div>
                      )}
                    </div>
                    <div className="course-card-footer">
                      <span className="course-meta-text">{course.oneTimePrice}</span>
                      <span className="course-arrow" aria-hidden="true">
                        <ArrowRight size={18} />
                      </span>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
          {filteredCourses.length > 1 && (
            <div className="course-carousel-controls" aria-label="Kurs kartalarini boshqarish">
              <button type="button" aria-label="Oldingi kurs" onClick={() => setCourseCarouselIndex((current) => (current - 1 + filteredCourses.length) % filteredCourses.length)}>‹</button>
              <div className="course-carousel-progress" aria-live="polite">
                <span className="course-carousel-count">
                  {String(courseCarouselIndex + 1).padStart(2, "0")}
                  <i>/</i>
                  {String(filteredCourses.length).padStart(2, "0")}
                </span>
                <span className="course-carousel-progress-track" aria-hidden="true">
                  <span style={{ width: `${((courseCarouselIndex + 1) / filteredCourses.length) * 100}%` }} />
                </span>
              </div>
              <button type="button" aria-label="Keyingi kurs" onClick={() => setCourseCarouselIndex((current) => (current + 1) % filteredCourses.length)}>›</button>
            </div>
          )}
          </>
        )}
      </section>

      {activeBundles.length > 0 && (
        <section className="bundles-section section-wrap" id="bundles">
          <div className="section-heading">
            <div>
              <div className="section-kicker">03 / SUPER TOPLAMLAR</div>
              <h2>
                Çegirmali kurs <span>paketlari</span>
              </h2>
            </div>
            <span className="bundles-section-note">
              Bir neçta kursni birga olib, 25% gaça tejang
            </span>
          </div>

          <div className="bundles-grid">
            {activeBundles.map((bundle) => {
              const pricing = computeBundlePricing(bundle, courses);
              return (
                <article key={bundle.id} className="bundle-card">
                  <div className="bundle-card-top">
                    <span className="bundle-badge">
                      <Layers size={13} /> {bundle.badge}
                    </span>
                    <span className="bundle-course-count">
                      {pricing.includedCourses.length} ta kurs · Umrbod kiriş
                    </span>
                  </div>

                  <h3>{bundle.title}</h3>
                  <p className="bundle-subtitle">{bundle.subtitle}</p>

                  <ul className="bundle-courses-list">
                    {pricing.includedCourses.map((c) => (
                      <li key={c.id}>
                        <Check size={14} />
                        <span>{c.title}</span>
                        <small>{c.oneTimePrice}</small>
                      </li>
                    ))}
                  </ul>

                  <div className="bundle-card-footer">
                    <div className="bundle-price-col">
                      <del>{pricing.originalText}</del>
                      <strong>{pricing.finalText}</strong>
                      <small>Tejov: {pricing.savingsText}</small>
                    </div>
                    <button
                      type="button"
                      className="button-primary auth-animated-btn"
                      onClick={() => router.push(`/checkout?bundle=${bundle.id}`)}
                    >
                      Paketni harid qiliş <ArrowRight size={15} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <section className="experience" id="experience">
        <div className="experience-inner section-wrap">
          <div className="section-kicker">04 / LEVEL TAJRIBASI</div>
          <div className="experience-layout">
            <h2>
              Faqat dars emas.
              <br />
              <span>Yangi tajriba.</span>
            </h2>
            <div className="experience-points">
              <p>
                <span>✦</span> Amaliy loyihalar orqali örganing
              </p>
              <p>
                <span>✦</span> Har bir videodarsdan söng 20 talik test bilan mustahkamlang
              </p>
              <p>
                <span>✦</span> Ilhomlantiruvçi muhitda öz yölingizni yarating
              </p>
            </div>
          </div>
          <div className="experience-bottom">
            <span>QIZIQIŞ BILAN ÖRGANING</span>
            <span>
              KELAJAGINGIZ UÇUN YARATILGAN <Star size={13} />
            </span>
          </div>
        </div>
      </section>

      <section className="platform-features-section section-wrap" aria-labelledby="platform-features-title">
        <div className="platform-features-heading">
          <div>
            <div className="section-kicker">05 / BILIMDAN NATIJAGACHA</div>
            <h2 id="platform-features-title">O‘rganing. Rivojlaning. <span>Natijangizni ko‘ring.</span></h2>
            <p>LEVEL Academy’da har bir yutug‘ingiz qayd etiladi va keyingi bosqich sari yo‘l ochadi.</p>
          </div>
          <span className="platform-features-mark" aria-hidden="true">LEVEL <b>✦</b></span>
        </div>
        <div className="platform-features-grid">
          <Link href="/profile" className="platform-feature-card feature-leaderboard">
            <span className="platform-feature-icon"><Trophy size={23} /></span>
            <span className="platform-feature-number">01 / RATING</span>
            <strong>Leaderboard</strong>
            <span className="platform-feature-description">O‘quvchilar reytingini kuzating va TOP-10 safiga kirish uchun harakat qiling.</span>
            <span className="platform-feature-link">Reytingni ko‘rish <ArrowRight size={15} /></span>
          </Link>
          <Link href="/profile" className="platform-feature-card feature-xp">
            <span className="platform-feature-icon"><Zap size={23} /></span>
            <span className="platform-feature-number">02 / PROGRESS</span>
            <strong>XP va Level tizimi</strong>
            <span className="platform-feature-description">Darslar, testlar va faollik orqali XP yig‘ing, yangi darajalarga ko‘tariling.</span>
            <span className="platform-feature-link">Progressni ko‘rish <ArrowRight size={15} /></span>
          </Link>
          <a href="#courses" className="platform-feature-card feature-quiz">
            <span className="platform-feature-icon"><BrainCircuit size={23} /></span>
            <span className="platform-feature-number">03 / KNOWLEDGE</span>
            <strong>Interactive Quiz</strong>
            <span className="platform-feature-description">Har bir darsdan keyingi interaktiv testlarda bilimingizni sinab ko‘ring.</span>
            <span className="platform-feature-link">Kurslarni tanlash <ArrowRight size={15} /></span>
          </a>
          <Link href="/profile" className="platform-feature-card feature-certificate">
            <span className="platform-feature-icon"><Award size={23} /></span>
            <span className="platform-feature-number">04 / ACHIEVEMENT</span>
            <strong>Digital Certificate</strong>
            <span className="platform-feature-description">Kursni muvaffaqiyatli yakunlang va raqamli sertifikatingizni oling.</span>
            <span className="platform-feature-link">Sertifikatlarim <ArrowRight size={15} /></span>
          </Link>
        </div>
      </section>

      <section className="academy-stats-section section-wrap" aria-labelledby="academy-stats-title">
        <div className="academy-stats-heading">
          <div>
            <div className="section-kicker">BILIM VA IMKONIYATLAR</div>
            <h2 id="academy-stats-title">
              Raqamlarda <span>LEVEL Academy.</span>
            </h2>
            <p>Akademiya katalogi va platformadagi haqiqiy ma’lumotlar asosida.</p>
          </div>
          <div className="academy-stats-mark" aria-hidden="true">LA<span>✦</span></div>
        </div>
        <div className="academy-stats-grid">
          <article className="academy-stat-card">
            <span className="academy-stat-index">01 / YO‘NALISHLAR</span>
            <strong>{courses.length}</strong>
            <span className="academy-stat-label">Kurs yo‘nalishlari</span>
          </article>
          <article className="academy-stat-card">
            <span className="academy-stat-index">02 / MATERIALLAR</span>
            <strong>{readyLessonCount}</strong>
            <span className="academy-stat-label">Tayyor dars materiallari</span>
          </article>
          <article className="academy-stat-card academy-stat-card-featured">
            <span className="academy-stat-index">03 / ISHONCH</span>
            <strong>{averageVerifiedRating}<small>{verifiedReviews.length ? "/5" : ""}</small></strong>
            <span className="academy-stat-label">
              {verifiedReviews.length
                ? `${verifiedReviews.length} ta tasdiqlangan o‘quvchi fikri`
                : "Hozircha tasdiqlangan baho yo‘q"}
            </span>
          </article>
        </div>
      </section>

      <section className="student-feedback-section section-wrap" aria-labelledby="student-feedback-title">
        <div className="student-feedback-heading">
          <div>
            <div className="section-kicker">O‘QUVCHILAR TAASSUROTI</div>
            <h2 id="student-feedback-title">
              Ularning fikri — <span>biz uchun muhim.</span>
            </h2>
            <p>Bu yerda faqat xaridi tasdiqlangan o‘quvchilarning izohlari ko‘rsatiladi.</p>
          </div>
          {verifiedReviews.length > 0 && (
            <div className="student-feedback-summary">
              <Star size={18} fill="currentColor" />
              <strong>{averageVerifiedRating}</strong>
              <span>/ 5 · {verifiedReviews.length} fikr</span>
            </div>
          )}
        </div>
        {verifiedReviews.length > 0 ? (
          <div className="student-feedback-grid">
            {verifiedReviews.slice(0, 3).map((review) => {
              const reviewCourse = courses.find((course) => course.id === review.courseId);
              const initials = review.authorName
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part[0] ?? "")
                .join("")
                .toUpperCase();
              return (
                <article className="student-feedback-card" key={review.id}>
                  <div className="student-feedback-card-top">
                    <span className="student-feedback-quote" aria-hidden="true">“</span>
                    <span className="student-feedback-verified">
                      <CheckCircle2 size={13} /> Xaridi tasdiqlangan
                    </span>
                  </div>
                  <p className="student-feedback-comment">{review.comment}</p>
                  <div className="student-feedback-rating" aria-label={`${review.rating} / 5 baho`}>
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star
                        key={index}
                        size={14}
                        fill={index < review.rating ? "currentColor" : "none"}
                      />
                    ))}
                  </div>
                  <div className="student-feedback-author">
                    <span className="student-feedback-avatar">{initials || "LA"}</span>
                    <span className="student-feedback-author-copy">
                      <strong>{review.authorName}</strong>
                      <small>{reviewCourse?.title ?? "LEVEL Academy o‘quvchisi"}</small>
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="student-feedback-empty">
            <span className="student-feedback-empty-icon"><Star size={20} /></span>
            <div>
              <strong>Birinchi fikrlarni kutyapmiz</strong>
              <p>O‘quvchilar kurs bo‘yicha tasdiqlangan fikr qoldirganidan so‘ng, ularning izohlari shu yerda paydo bo‘ladi.</p>
            </div>
          </div>
        )}
      </section>

      <section className="corporate-section section-wrap" id="corporate">
        <button type="button" className="corporate-entry-card" onClick={() => setCorpModalOpen(true)}>
          <span className="corporate-entry-icon"><Building2 size={25}/></span>
          <span className="corporate-entry-copy">
            <small>LEVEL ACADEMY · BIZNES UCHUN</small>
            <strong>Korporativ ta’lim va jamoaviy xarid</strong>
            <span>Kompaniya va jamoangiz uchun maxsus chegirmalar, qulay hisob-kitob hamda alohida voucherlar.</span>
          </span>
          <span className="corporate-entry-action">Taklifni ko‘rish <ArrowRight size={17}/></span>
        </button>
        {corpModalOpen && (
          <div className="corporate-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCorpModalOpen(false); }}>
            <div className="corporate-modal-panel" role="dialog" aria-modal="true" aria-labelledby="corporate-modal-title">
              <div className="corporate-modal-topbar">
                <div><small>LEVEL ACADEMY · KORPORATIV XIZMAT</small><h2 id="corporate-modal-title">Jamoaviy xarid</h2></div>
                <button type="button" className="corporate-modal-close" onClick={() => setCorpModalOpen(false)} aria-label="Oynani yopish"><X size={20}/></button>
              </div>
                      <div className="corporate-grid">
          <div className="corporate-info-col">
            <div className="section-kicker">05 / KORPORATIV TA’LIM VA JAMOAVIY XARID</div>
            <h2>
              Jamoangizni birgalikda <span>yangi bosqiçga</span> olib çiqing
            </h2>
            <p className="corporate-lead">
              Kompaniyalar, öquv markazlari va maktablar uçun maxsus hajmli
              çegirmalar hamda har bir xodim uçun alohida faollaştiriladigan
              vauçer kodlari taqdim etiladi.
            </p>

            <div className="corporate-tiers-grid">
              <div className={`corporate-tier-card ${corpSeats >= 5 && corpSeats < 10 ? "is-active" : ""}`}>
                <span>5 – 9 ta örin</span>
                <strong>-15% çegirma</strong>
                <small>Kiçik jamoalar uçun</small>
              </div>
              <div className={`corporate-tier-card ${corpSeats >= 10 && corpSeats < 25 ? "is-active" : ""}`}>
                <span>10 – 24 ta örin</span>
                <strong>-25% çegirma</strong>
                <small>Örta biznes va jamoalar</small>
              </div>
              <div className={`corporate-tier-card ${corpSeats >= 25 ? "is-active" : ""}`}>
                <span>25+ ta örin</span>
                <strong>-35% çegirma</strong>
                <small>Yirik taşkilotlar uçun</small>
              </div>
            </div>

            <div className="corporate-live-calc">
              <div className="corp-calc-row">
                <span>Tanlangan kurs ({corpCourse?.title}):</span>
                <strong>{corpCourse?.oneTimePrice} / kishi</strong>
              </div>
              <div className="corp-calc-row">
                <span>Örinlar soni va hajmli çegirma:</span>
                <strong>
                  {corpSeats} nafar · {corpDiscountPercent > 0 ? `-${corpDiscountPercent}%` : "Standart narx"}
                </strong>
              </div>
              <div className="corp-calc-total">
                <div>
                  <span>Jami taxminiy qiymat</span>
                  {corpSavingsSom > 0 && (
                    <small>Tejab qolinasiz: {formatSom(corpSavingsSom)}</small>
                  )}
                </div>
                <strong>{formatSom(corpFinalSom)}</strong>
              </div>
            </div>
          </div>

          <div className="corporate-form-card">
            {corpSubmitted ? (
              <div className="corporate-submitted-box">
                <CheckCircle2 size={36} className="enroll-success-icon" />
                <h3>Korporativ sörovingiz qabul qilindi!</h3>
                <p>
                  <strong>{corpSubmitted.organizationName}</strong> uçun{" "}
                  <strong>{corpSubmitted.seatsCount} nafar</strong> öquvçiga{" "}
                  <strong>{corpSubmitted.courseTitle}</strong> böyiça ariza
                  yuborildi. Menejerimiz tez orada {corpSubmitted.contactPhone}{" "}
                  orqali boğlanib şartnoma va vauçerlarni tayyorlaydi.
                </p>
                <div className="corporate-submitted-meta">
                  <span>Sörov ID: {corpSubmitted.id.slice(0, 12).toUpperCase()}</span>
                  <span>Çegirma: -{corpSubmitted.discountPercent}%</span>
                  <strong>{formatSom(corpSubmitted.estimatedTotalSom)}</strong>
                </div>
                <button
                  type="button"
                  className="button-primary"
                  onClick={() => setCorpSubmitted(null)}
                >
                  Yangi hisob-kitob qiliş
                </button>
              </div>
            ) : (
              <form
                className="corporate-form"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setCorpError("");
                  if (corpOrgName.trim().length < 2) {
                    setCorpError("Taşkilot yoki kompaniya nomini kiriting.");
                    return;
                  }
                  if (corpContactName.trim().length < 2) {
                    setCorpError("Mas’ul şaxs ismini kiriting.");
                    return;
                  }
                  if (corpContactPhone.trim().length < 4) {
                    setCorpError("Aloqa telefon raqami yoki Telegram kiriting.");
                    return;
                  }
                  setCorpSubmitting(true);
                  const nowIso = new Date().toISOString();
                  const reqRecord: CorporateRequestRecord = {
                    id: `corp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                    ownerUid: auth.currentUser?.uid || user?.id || "guest",
                    organizationName: corpOrgName.trim(),
                    contactName: corpContactName.trim(),
                    contactPhone: corpContactPhone.trim(),
                    courseId: corpCourse.id,
                    courseTitle: corpCourse.title,
                    seatsCount: corpSeats,
                    discountPercent: corpDiscountPercent,
                    estimatedTotalSom: corpFinalSom,
                    note: corpNote.trim() || undefined,
                    status: "new",
                    voucherCodes: [],
                    createdAt: nowIso,
                    updatedAt: nowIso,
                  };
                  try {
                    await submitCorporateRequestToFirestore(reqRecord);
                  } catch {
                    // Local save already persisted inside helper
                  }
                  fetch("/api/notify/telegram", {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      "X-Requested-With": "fetch",
                    },
                    body: JSON.stringify({
                      notificationType: "corporate",
                      organizationName: reqRecord.organizationName,
                      contactName: reqRecord.contactName,
                      contactPhone: reqRecord.contactPhone,
                      courseTitle: reqRecord.courseTitle,
                      seatsCount: reqRecord.seatsCount,
                      discountPercent: reqRecord.discountPercent,
                      estimatedTotalText: formatSom(reqRecord.estimatedTotalSom),
                      note: reqRecord.note,
                    }),
                  }).catch(() => {});

                  setCorpSubmitting(false);
                  setCorpSubmitted(reqRecord);
                  setCorpOrgName("");
                  setCorpContactName("");
                  setCorpContactPhone("");
                  setCorpNote("");
                }}
                noValidate
              >
                <div className="corporate-form-head">
                  <Building2 size={18} />
                  <div>
                    <strong>Tijoriy taklif va hisob-faktura oliş</strong>
                    <small>Ma’lumotlarni qoldiring — 15 daqiqada javob beramiz</small>
                  </div>
                </div>

                <label className="enroll-field">
                  <span>Taşkilot / Kompaniya nomi</span>
                  <input
                    type="text"
                    value={corpOrgName}
                    onChange={(e) => setCorpOrgName(e.target.value)}
                    placeholder="Masalan: TechnoSoft MCHJ"
                    maxLength={140}
                    required
                  />
                </label>

                <div className="enroll-form-grid">
                  <label className="enroll-field">
                    <span>Mas’ul şaxs ismi</span>
                    <input
                      type="text"
                      value={corpContactName}
                      onChange={(e) => setCorpContactName(e.target.value)}
                      placeholder="Ism familiyangiz"
                      maxLength={100}
                      required
                    />
                  </label>

                  <label className="enroll-field">
                    <span>Telefon yoki Telegram</span>
                    <input
                      type="text"
                      value={corpContactPhone}
                      onChange={(e) => setCorpContactPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                      maxLength={120}
                      required
                    />
                  </label>
                </div>

                <div className="enroll-form-grid">
                  <label className="enroll-field">
                    <span>Kurs yönalişi</span>
                    <select
                      value={corpCourse.id}
                      onChange={(e) => setCorpCourseId(e.target.value)}
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title} ({c.oneTimePrice})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="enroll-field">
                    <span>Öquvçilar soni ({corpSeats} ta)</span>
                    <div className="corp-seats-input-wrap">
                      <Users size={15} />
                      <input
                        type="number"
                        min={3}
                        max={500}
                        value={corpSeats}
                        onChange={(e) =>
                          setCorpSeats(
                            Math.max(3, Math.min(500, Number(e.target.value) || 3)),
                          )
                        }
                      />
                    </div>
                  </label>
                </div>

                <input
                  type="range"
                  min={3}
                  max={60}
                  value={Math.min(60, corpSeats)}
                  onChange={(e) => setCorpSeats(Number(e.target.value))}
                  className="corp-seats-range"
                  aria-label="Öquvçilar soni slayderi"
                />

                <label className="enroll-field">
                  <span>Qöşimça izoh (ixtiyoriy)</span>
                  <input
                    type="text"
                    value={corpNote}
                    onChange={(e) => setCorpNote(e.target.value)}
                    placeholder="Masalan: Xodimlarga vauçer kodlari şaklida kerak"
                    maxLength={400}
                  />
                </label>

                {corpError && <p className="enroll-error">{corpError}</p>}

                <button
                  type="submit"
                  disabled={corpSubmitting}
                  className="button-primary auth-animated-btn corporate-submit-btn"
                >
                  {corpSubmitting
                    ? "Yuborilmoqda..."
                    : `Ariza yuboriş (${formatSom(corpFinalSom)})`}{" "}
                  <ArrowRight size={15} />
                </button>
              </form>
            )}
          </div>
        </div>
            </div>
          </div>
        )}
      </section>

      <section className="join section-wrap" id="join">
        <div className="join-card">
          <div className="join-copy">
            <div className="join-kicker-row">
              <span className="join-spark" aria-hidden="true">✦</span>
              <div className="section-kicker">04 / SIZNING HIKOYAINGIZ BOŞLANADI</div>
            </div>
            <h2>
              Kelajagingizni <em>kaşf eting.</em>
            </h2>
            <p>
              Kelajak sari navbatdagi qadamingizni bugun qöying — kursni tanlang
              va faqat 1 marta tölov bilan umrbod örganing.
            </p>
            <div className="join-actions-row">
              <button
                type="button"
                className="button-primary"
                onClick={() => openCourseModal(courses[0], "enroll")}
              >
                Kursga röyxatdan ötiş <ArrowRight size={15} />
              </button>
              <a
                className="header-login"
                href="https://t.me/level_course"
                target="_blank"
                rel="noreferrer"
              >
                <svg className="brand-social-icon telegram-brand-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="m6.7 11.7 10.1-4c.5-.2 1 .1.8.8l-1.7 8c-.1.6-.5.7-1 .4l-2.8-2.1-1.4 1.4c-.2.2-.4.3-.7.3l.2-3 5.4-4.9c.2-.2-.1-.3-.4-.1l-6.7 4.2-2.9-.9c-.6-.2-.6-.6.1-.9Z" fill="#fff"/></svg> Telegram
              </a>
              <a
                className="header-login social-instagram-link"
                href="https://www.instagram.com/level.course?cnvx=c204M3pubTMwM3F2"
                target="_blank"
                rel="noreferrer"
              >
                <svg className="brand-social-icon instagram-brand-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="17.5" cy="6.8" r="1.2" fill="currentColor"/></svg> Instagram
              </a>
            </div>
            <span className="join-foot">KELAJAGINGIZ SIZNI KUTMOQDA</span>
          </div>

          <div className="join-media">
            <img
              src="/images/hero-academy-bg.png"
              alt="LEVEL Academy binosi — kunduzgi köriniş"
              className="join-media-img join-media-light"
              loading="lazy"
              decoding="async"
            />
            <img
              src="/images/hero-academy-bg-night.jpg"
              alt="LEVEL Academy binosi — tungi köriniş"
              className="join-media-img join-media-dark"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-top-grid">
            <div className="footer-brand-col">
              <a
                className="footer-slogan-link"
                href="#top"
                aria-label="LEVEL Academy — Level Up Your Skills"
              >
                <img
                  className="footer-slogan-banner footer-slogan-light"
                  src="/images/level-slogan-light.png"
                  alt="LEVEL Academy — Level Up Your Skills"
                  loading="lazy"
                  decoding="async"
                />
                <img
                  className="footer-slogan-banner footer-slogan-dark"
                  src="/images/level-slogan-dark.png"
                  alt="LEVEL Academy — Level Up Your Skills"
                />
              </a>
              <div className="footer-social-links" aria-label="LEVEL Academy ijtimoiy tarmoqlari">
                <a href="https://t.me/level_course" target="_blank" rel="noreferrer" aria-label="Telegram kanal">
                  <svg className="brand-social-icon telegram-brand-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="m6.7 11.7 10.1-4c.5-.2 1 .1.8.8l-1.7 8c-.1.6-.5.7-1 .4l-2.8-2.1-1.4 1.4c-.2.2-.4.3-.7.3l.2-3 5.4-4.9c.2-.2-.1-.3-.4-.1l-6.7 4.2-2.9-.9c-.6-.2-.6-.6.1-.9Z" fill="#fff"/></svg>
                  <span>Telegram</span>
                </a>
                <a href="https://www.instagram.com/level.course?cnvx=c204M3pubTMwM3F2" target="_blank" rel="noreferrer" aria-label="Instagram sahifa">
                  <svg className="brand-social-icon instagram-brand-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="17.5" cy="6.8" r="1.2" fill="currentColor"/></svg>
                  <span>Instagram</span>
                </a>
              </div>
            </div>

            <div className="footer-links-col">
              <h3>Bölimlar</h3>
              <nav className="footer-nav" aria-label="Footer navigatsiyasi">
                <a href="#about">Akademiya haqida</a>
                <a href="#courses">Kurslar</a>
                <a href="#experience">Afzalliklar</a>
                <Link href="/verify">Sertifikat tekşiriş</Link>
                <Link href="/teachers">Ustozlar</Link>
                <Link href="/help">Savol-javob va yordam</Link>
                {user ? (
                  <Link href="/profile">Şaxsiy profil</Link>
                ) : (
                  <>
                    <Link href="/login">Hisobga kiriş</Link>
                    <Link href="/register">Röyxatdan ötiş</Link>
                  </>
                )}
              </nav>
            </div>

            <div className="footer-links-col">
              <h3>Kurslar va Aloqa</h3>
              <nav className="footer-nav" aria-label="Kurslar va aloqa">
                {courses.map((course) => (
                  <Link
                    key={course.id}
                    href={`/courses/${course.id}`}
                    className="footer-course-btn"
                  >
                    {course.title}
                  </Link>
                ))}
                <a
                  href="https://t.me/level_course"
                  target="_blank"
                  rel="noreferrer"
                  className="footer-telegram-link"
                >
                  Telegram orqali boğlaniş <ArrowRight size={14} />
                </a>
              </nav>
            </div>
          </div>

          <div className="footer-bottom-bar">
            <span>© 2026 LEVEL Academy · Barça huquqlar himoyalangan</span>
            <a className="footer-back-top" href="#top">
              Yuqoriga qaytiş ↑
            </a>
          </div>
        </div>
      </footer>

      <CourseModal
        isOpen={modalOpen}
        initialCourse={modalCourse}
        initialTab={modalTab}
        lessons={lessons}
        onClose={() => setModalOpen(false)}
      />

    </main>
  );
}
