"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronDown, CircleHelp, CreditCard, GraduationCap, MessageCircle, PlayCircle, Award } from "lucide-react";

const FAQ_GROUPS = [
  {
    title: "Kursga yozilish",
    icon: GraduationCap,
    items: [
      { q: "Kursga qanday yozilaman?", a: "Bosh sahifadagi “Kurslar” bo‘limidan kerakli yo‘nalishni tanlang va “Kursga yozilish” tugmasini bosing. Ariza formasidagi ma’lumotlarni yuboring. Jamoamiz keyingi qadamlar bo‘yicha siz bilan bog‘lanadi." },
      { q: "Qaysi kursni tanlashim kerak?", a: "Har bir kurs sahifasida yo‘nalish, daraja, davomiylik va o‘quv dasturi ko‘rsatilgan. O‘zingizning maqsadingiz va hozirgi bilim darajangizga mos kursni tanlang. Savolingiz bo‘lsa, Telegram orqali murojaat qilishingiz mumkin." },
      { q: "Kurslar kimlar uchun mo‘ljallangan?", a: "Kursning boshlang‘ich darajasi va talablarini uning tavsifidan ko‘rishingiz mumkin. Ayrim yo‘nalishlar noldan boshlash uchun mo‘ljallangan." },
    ],
  },
  {
    title: "To‘lov va kirish",
    icon: CreditCard,
    items: [
      { q: "Kurs uchun qanday to‘lov qilaman?", a: "Kursga yozilish jarayonida mavjud to‘lov usullari ko‘rsatiladi. To‘lovni faqat sayt ko‘rsatgan rasmiy rekvizit yoki usullar orqali amalga oshiring." },
      { q: "To‘lovdan keyin darslar qachon ochiladi?", a: "To‘lov tasdiqlangach, kursga kirish huquqi profilingizda faollashtiriladi. Holat yangilanmasa, to‘lov ma’lumoti bilan yordam xizmatiga murojaat qiling." },
      { q: "To‘lov holatini qayerdan tekshiraman?", a: "Hisobingizga kirib, profil yoki bildirishnomalarni tekshiring. Zarur bo‘lsa, Telegram yordam xizmatiga yozing." },
    ],
  },
  {
    title: "Darslar va o‘qish",
    icon: PlayCircle,
    items: [
      { q: "Darslarni qayerdan ko‘raman?", a: "Kursga kirish huquqi berilgach, shaxsiy profilingiz yoki o‘quv portalidan tegishli kursni oching. Tayyor videodarslar shu yerda ko‘rinadi." },
      { q: "Darsni qayta ko‘rish mumkinmi?", a: "Portalda mavjud bo‘lgan darslarni o‘zingizga qulay vaqtda qayta ochib ko‘rishingiz mumkin." },
      { q: "Har bir darsdan keyin test bormi?", a: "Kurs portalida test biriktirilgan darslarda mavzu bo‘yicha savollarni yechishingiz mumkin. Test natijalari o‘quv jarayonida aks etadi." },
    ],
  },
  {
    title: "Sertifikat",
    icon: Award,
    items: [
      { q: "Sertifikatni qanday olaman?", a: "Sertifikat kursning yakunlash talablariga muvofiq beriladi. Shaxsiy kabinetingizdagi kurs progressi va sertifikat bo‘limini tekshiring." },
      { q: "Sertifikat haqiqiyligini tekshirish mumkinmi?", a: "Ha. Saytdagi “Sertifikat tekshirish” sahifasiga o‘tib, sertifikat kodini kiriting." },
    ],
  },
];

export default function HelpPage() {
  const [openItem, setOpenItem] = useState("Kursga qanday yozilaman?");
  return (
    <main className="info-page">
      <div className="info-page-shell">
        <Link href="/" className="info-back-link"><ArrowLeft size={16}/> Bosh sahifa</Link>
        <div className="info-hero">
          <span className="info-eyebrow"><CircleHelp size={15}/> YORDAM MARKAZI</span>
          <h1>Savollaringizga <em>javoblar.</em></h1>
          <p>Kurslar, ro‘yxatdan o‘tish, to‘lov, darslar va sertifikatlar bo‘yicha kerakli ma’lumotlarni shu yerdan toping.</p>
        </div>
        <div className="faq-layout">
          <aside className="faq-aside">
            <strong>Tezkor yordam kerakmi?</strong>
            <p>Javob topa olmagan bo‘lsangiz, jamoamizga Telegram orqali yozing.</p>
            <a href="https://t.me/level_course" target="_blank" rel="noreferrer" className="button-primary"><MessageCircle size={16}/> Telegram orqali bog‘lanish</a>
            <Link href="/verify" className="faq-verify-link">Sertifikatni tekshirish <ArrowRight size={15}/></Link>
          </aside>
          <div className="faq-groups">
            {FAQ_GROUPS.map((group, groupIndex) => {
              const Icon = group.icon;
              return <section className="faq-group" key={group.title}>
                <div className="faq-group-heading"><span><Icon size={18}/></span><div><small>0{groupIndex + 1} / BO‘LIM</small><h2>{group.title}</h2></div></div>
                <div className="faq-list">
                  {group.items.map((item) => {
                    const isOpen = openItem === item.q;
                    return <article className={`faq-item ${isOpen ? "is-open" : ""}`} key={item.q}>
                      <button type="button" aria-expanded={isOpen} onClick={() => setOpenItem(isOpen ? "" : item.q)}>
                        <span>{item.q}</span><ChevronDown size={18}/>
                      </button>
                      {isOpen && <p>{item.a}</p>}
                    </article>;
                  })}
                </div>
              </section>;
            })}
          </div>
        </div>
        <div className="info-bottom-cta"><div><span>HALI HAM SAVOLINGIZ BORMI?</span><h2>Birgalikda yechim topamiz.</h2></div><a href="https://t.me/level_course" target="_blank" rel="noreferrer">Biz bilan bog‘laning <ArrowRight size={16}/></a></div>
      </div>
    </main>
  );
}
