import Link from "next/link";
import {
  ArrowLeft, ArrowRight, GraduationCap, MessageCircle, Laptop, Monitor,
  Code2, Car, Sparkles, Award, BookOpen, Target, CheckCircle2,
  MoveUpRight, Lightbulb, Rocket
} from "lucide-react";

const subjects = [
  { number: "01", icon: Laptop, title: "Kompyuter savodxonligi", text: "Kompyuter bilan erkin ishlash, fayllar, internet va raqamli kundalik ko‘nikmalar.", tag: "BOSHLANG‘ICH", tone: "sky" },
  { number: "02", icon: Monitor, title: "Microsoft Office", text: "Word, Excel va PowerPoint’da hujjatlar, jadvallar va taqdimotlar tayyorlash.", tag: "AMALIY TA’LIM", tone: "violet" },
  { number: "03", icon: Code2, title: "Frontend dasturlash", text: "HTML, CSS va JavaScript asosida zamonaviy veb-sahifalar yaratish.", tag: "IT & CODE", tone: "mint" },
  { number: "04", icon: Car, title: "Yo‘l harakati qoidalari", text: "Yo‘l belgilari, harakat qoidalari va vaziyatlarni to‘g‘ri tahlil qilish.", tag: "NAZARIYA + TEST", tone: "amber" },
];

const principles = [
  { icon: Lightbulb, title: "Tushunarli yondashuv", text: "Murakkab mavzularni sodda, izchil va bosqichma-bosqich tushuntirish." },
  { icon: Rocket, title: "Amaliy natija", text: "Har bir mavzuni mashq va real vazifalar orqali mustahkamlash." },
  { icon: Target, title: "Maqsad sari", text: "O‘quvchining darajasi va maqsadiga mos o‘quv yo‘nalishini tanlash." },
];

export default function TeachersPage() {
  return (
    <main className="info-page teachers-page">
      <div className="teachers-shell">
        <header className="teachers-topbar">
          <Link href="/teachers" className="teachers-back"><ArrowLeft size={16}/> Ustozlar</Link>
          <Link href="/" className="teachers-brand"><span>LEVEL</span><i>ACADEMY</i></Link>
          <a className="teachers-top-contact" href="https://t.me/level_course" target="_blank" rel="noreferrer">Bog‘lanish <MoveUpRight size={15}/></a>
        </header>

        <section className="teachers-hero-v2">
          <div className="teachers-hero-copy">
            <span className="teachers-overline"><span/> BIZNING JAMOA <i>•</i> LEVEL ACADEMY</span>
            <h1>Bilimni ulashamiz.<br/><em>Imkoniyatlarni</em> ochamiz.</h1>
            <p>Har bir katta natija to‘g‘ri yo‘l ko‘rsatuvchi ustozdan boshlanadi. Bizning maqsad — bilimni amaliy ko‘nikmaga aylantirish.</p>
            <div className="teachers-hero-actions">
              <a href="#ustoz" className="teachers-primary-btn">Ustoz bilan tanishing <ArrowRight size={17}/></a>
              <a href="#yonalishlar" className="teachers-secondary-btn">Yo‘nalishlarni ko‘rish</a>
            </div>
            <div className="teachers-proof-row">
              <div className="teachers-proof-icon"><GraduationCap size={18}/></div>
              <div><strong>Ta’lim + amaliyot</strong><span>Ko‘nikmaga yo‘naltirilgan darslar</span></div>
            </div>
          </div>
          <div className="teachers-hero-art" aria-label="LEVEL Academy ustoz konsept tasviri">
            <div className="teachers-art-orbit orbit-one"/><div className="teachers-art-orbit orbit-two"/>
            <div className="teachers-art-glow"/>
            <div className="teachers-art-panel">
              <div className="teachers-art-panel-top"><span><i/> TEACHER PROFILE</span><Sparkles size={17}/></div>
              <div className="teachers-art-avatar"><img src="/teachers/abdokimov-zoxid.webp" alt="Abdokimov Zoxid"/><b><CheckCircle2 size={16}/></b></div>
              <div className="teachers-art-name">Abdokimov Zoxid</div>
              <div className="teachers-art-role">DIGITAL SKILLS & DEVELOPMENT</div>
              <div className="teachers-art-divider"/>
              <div className="teachers-art-metrics"><div><strong>6+</strong><span>YIL TAJRIBA</span></div><div><strong>04</strong><span>TA’LIM YO‘NALISHI</span></div></div>
            </div>
            <div className="teachers-float-chip chip-top"><span><Award size={16}/></span><div><b>Amaliy ta’lim</b><small>Natijaga yo‘naltirilgan</small></div></div>
            <div className="teachers-float-chip chip-bottom"><span><BookOpen size={16}/></span><div><b>4 ta yo‘nalish</b><small>Bilimdan ko‘nikmagacha</small></div></div>
            <div className="teachers-art-caption">LEARN <i>•</i> PRACTICE <i>•</i> GROW</div>
          </div>
          <div className="teachers-hero-index"><span>01</span><i/> USTOZLAR VA TA’LIM</div>
        </section>

        <section className="teachers-mentor-section" id="ustoz">
          <div className="teachers-section-intro">
            <div><span className="teachers-section-kicker">USTOZ PROFILI / 01</span><h2>Ta’lim ortida<br/><em>tajriba va ishtiyoq.</em></h2></div>
            <p>O‘rgatish — bu faqat ma’lumot berish emas. Bu o‘quvchiga mustaqil fikrlash va yangi imkoniyatlarni kashf etishga yordam berishdir.</p>
          </div>
          <article className="teachers-mentor-card">
            <div className="teachers-mentor-visual">
              <div className="teachers-mentor-grid"/>
              <img className="teachers-mentor-photo" src="/teachers/abdokimov-zoxid.webp" alt="Abdokimov Zoxid"/>
              <div className="teachers-mentor-vertical">LEVEL ACADEMY <i>•</i> INSTRUCTOR</div>
              <div className="teachers-mentor-number">01<span>/01</span></div>
            </div>
            <div className="teachers-mentor-info">
              <div className="teachers-mentor-topline"><span><i/> ASOSIY USTOZ</span><span className="teachers-mentor-verified"><CheckCircle2 size={14}/> PROFIL</span></div>
              <h3>Abdokimov<br/><em>Zoxid</em></h3>
              <p className="teachers-mentor-title">Dasturchi · Raqamli savodxonlik ustozi</p>
              <p className="teachers-mentor-bio">Kompyuter savodxonligi, Microsoft Office, Frontend dasturlash hamda yo‘l harakati qoidalari bo‘yicha bilim va amaliy ko‘nikmalarni o‘rgatadi.</p>
              <div className="teachers-mentor-facts">
                <div><strong>6+</strong><span>YILLIK TAJRIBA</span></div>
                <div><strong>04</strong><span>YO‘NALISHLAR</span></div>
                <div><strong>100%</strong><span>AMALIY YONDASHUV</span></div>
              </div>
              <a className="teachers-mentor-cta" href="https://t.me/level_course" target="_blank" rel="noreferrer">Ustoz bilan bog‘lanish <ArrowRight size={17}/></a>
            </div>
          </article>
        </section>

        <section className="teachers-subjects-section" id="yonalishlar">
          <div className="teachers-section-intro subjects-intro">
            <div><span className="teachers-section-kicker">BILIM XARITASI / 02</span><h2>Ustoz qaysi<br/><em>yo‘nalishlarda dars beradi?</em></h2></div>
            <p>Har bir yo‘nalish aniq maqsad, tushunarli dastur va amaliy mashg‘ulotlar asosida tashkil etiladi.</p>
          </div>
          <div className="teachers-subjects-grid">
            {subjects.map(({number, icon: Icon, title, text, tag, tone}) => (
              <article className={`teachers-subject-tile tone-${tone}`} key={number}>
                <div className="teachers-subject-tile-top"><span>{number} / COURSE</span><Icon size={21}/></div>
                <div className="teachers-subject-symbol"><Icon size={27}/></div>
                <h3>{title}</h3><p>{text}</p>
                <div className="teachers-subject-tile-bottom"><span>{tag}</span><ArrowUpRightIcon/></div>
              </article>
            ))}
          </div>
        </section>

        <section className="teachers-method-section">
          <div className="teachers-method-heading"><span className="teachers-section-kicker">BIZNING YONDASHUV / 03</span><h2>O‘rganish jarayoni<br/><em>mazmunli bo‘lishi kerak.</em></h2></div>
          <div className="teachers-method-grid">
            {principles.map(({icon: Icon,title,text},index)=>(
              <article className="teachers-method-card" key={title}><span className="teachers-method-index">0{index+1}</span><div className="teachers-method-icon"><Icon size={21}/></div><h3>{title}</h3><p>{text}</p></article>
            ))}
          </div>
        </section>

        <section className="teachers-bottom-banner">
          <div className="teachers-banner-orb"/>
          <div><span>KEYINGI QADAMINGIZNI BUGUN BOSHLANG</span><h2>Bilim olishga tayyormisiz?</h2><p>O‘zingizga mos yo‘nalishni tanlang va biz bilan bog‘laning.</p></div>
          <a href="https://t.me/level_course" target="_blank" rel="noreferrer">Telegram orqali yozish <MessageCircle size={17}/></a>
        </section>
        <footer className="teachers-footer"><Link href="/">LEVEL <span>ACADEMY</span></Link><p>© {new Date().getFullYear()} LEVEL Academy. Barcha huquqlar himoyalangan.</p><a href="https://t.me/level_course" target="_blank" rel="noreferrer">Telegram <ArrowRight size={14}/></a></footer>
      </div>
    </main>
  );
}

function ArrowUpRightIcon() {
  return <MoveUpRight size={17}/>;
}
