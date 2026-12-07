import Link from "next/link";
import { ArrowLeft, ArrowRight, GraduationCap, MessageCircle, Laptop, Monitor, Code2, Car } from "lucide-react";

const subjects = [
  { icon: Laptop, title: "Kompyuter savodxonligi", text: "Kompyuterdan samarali va ishonchli foydalanish asoslari." },
  { icon: Monitor, title: "Microsoft Office", text: "Word, Excel va PowerPoint dasturlarida amaliy ishlash." },
  { icon: Code2, title: "Frontend dasturlash", text: "Veb-sahifalar yaratish va zamonaviy frontend ko‘nikmalari." },
  { icon: Car, title: "Yo‘l harakati qoidalari", text: "Yo‘l harakati qoidalarini tushunish va o‘rganish." },
];

export default function TeachersPage() {
  return (
    <main className="info-page">
      <div className="info-page-shell">
        <Link href="/" className="info-back-link"><ArrowLeft size={16}/> Bosh sahifa</Link>
        <section className="teachers-hero">
          <span className="info-eyebrow"><GraduationCap size={15}/> LEVEL ACADEMY JAMOASI</span>
          <h1>Bilim ulashadigan <em>ustozlar.</em></h1>
          <p>LEVEL Academy’da bilim va amaliy ko‘nikmalarni rivojlantirishga yo‘naltirilgan ta’lim.</p>
        </section>
        <section className="teacher-profile-card">
          <div className="teacher-profile-visual" aria-label="Abdokimov Zoxid profil belgisi">
            <div className="teacher-profile-initials">AZ</div>
            <span className="teacher-profile-status"><span/> LEVEL ACADEMY USTOZI</span>
          </div>
          <div className="teacher-profile-content">
            <span className="teacher-profile-kicker">USTOZ PROFILI</span>
            <h2>Abdokimov Zoxid</h2>
            <p className="teacher-profile-role">Dasturchi va raqamli savodxonlik yo‘nalishlari ustozi</p>
            <div className="teacher-experience"><strong>6+</strong><span>yillik tajriba</span></div>
            <p className="teacher-profile-bio">Kompyuter savodxonligi, Microsoft Office dasturlari, Frontend dasturlash hamda yo‘l harakati qoidalari bo‘yicha ta’lim beradi.</p>
            <a className="teacher-contact-link" href="https://t.me/level_course" target="_blank" rel="noreferrer">Ustoz bilan bog‘lanish <ArrowRight size={16}/></a>
          </div>
        </section>
        <section className="teacher-subject-section">
          <div className="teacher-section-heading"><span>TA’LIM YO‘NALISHLARI</span><h2>O‘rgatiladigan fanlar</h2></div>
          <div className="teacher-subject-grid">
            {subjects.map(({ icon: Icon, title, text }) => (
              <article className="teacher-subject-card" key={title}>
                <span className="teacher-subject-icon"><Icon size={21}/></span>
                <h3>{title}</h3><p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="teachers-values">
          <article><span>01</span><h2>Amaliy tajriba</h2><p>Nazariy bilimni amaliy mashg‘ulotlar bilan mustahkamlashga e’tibor.</p></article>
          <article><span>02</span><h2>Shaxsiy yondashuv</h2><p>O‘quvchining maqsadi va tayyorgarlik darajasiga mos yo‘l xaritasi.</p></article>
          <article><span>03</span><h2>Natijaga yo‘naltirish</h2><p>Mustaqil ishlash va real ko‘nikmalarni rivojlantirishga qaratilgan ta’lim.</p></article>
        </section>
        <div className="info-bottom-cta"><div><span>USTOZLAR BILAN BOG‘LANISH</span><h2>O‘zingizga mos kursni tanlang.</h2></div><a href="https://t.me/level_course" target="_blank" rel="noreferrer">Telegram orqali yozish <MessageCircle size={16}/></a></div>
      </div>
    </main>
  );
}
