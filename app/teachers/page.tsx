import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function TeachersPage() {
  return (
    <main className="teacher-directory-page">
      <div className="teacher-directory-orb teacher-directory-orb-one"/>
      <div className="teacher-directory-orb teacher-directory-orb-two"/>
      <Link href="/teachers/abdokimov-zoxid" className="teacher-directory-card" aria-label="Abdokimov Zoxid profilini ochish">
        <img src="/teachers/abdokimov-zoxid.webp" alt="Abdokimov Zoxid" className="teacher-directory-photo"/>
        <div className="teacher-directory-shade"/>
        <div className="teacher-directory-name">Abdokimov Zoxid</div>
        <span className="teacher-directory-arrow"><ArrowUpRight size={19}/></span>
      </Link>
    </main>
  );
}
