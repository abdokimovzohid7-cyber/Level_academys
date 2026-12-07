import Link from "next/link";
import { ArrowLeft, ArrowRight, GraduationCap, MessageCircle, Sparkles } from "lucide-react";

export default function TeachersPage() {
  return (
    <main className="info-page">
      <div className="info-page-shell">
        <Link href="/" className="info-back-link"><ArrowLeft size={16}/> Bosh sahifa</Link>
        <section className="teachers-hero">
          <span className="info-eyebrow"><GraduationCap size={15}/> LEVEL ACADEMY JAMOASI</span>
          <h1>Bilim ulashadigan <em>ustozlar.</em></h1>
          <p>Har bir kuchli natija ortida tajriba, e’tibor va to‘g‘ri yo‘l-yo‘riq bor. Ustozlarimiz haqidagi tasdiqlangan ma’lumotlar shu sahifada jamlanadi.</p>
          <div className="teachers-note"><Sparkles size={19}/><div><strong>Ustozlar profillari tayyorlanmoqda</strong><span>Ism-sharif, mutaxassislik, tajriba va olib boradigan kurslar bo‘yicha ma’lumotlar tasdiqlangach, bu yerda alohida profillar ko‘rinadi.</span></div></div>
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
