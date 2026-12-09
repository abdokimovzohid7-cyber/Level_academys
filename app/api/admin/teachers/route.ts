import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { getServerFirestore } from "@/lib/firebase-admin";
import { verifyAdminToken } from "@/lib/admin-auth";

export const runtime = "nodejs";
const COOKIE = "level_admin_session";

function isAdmin(request: NextRequest): boolean {
  const token = request.cookies.get(COOKIE)?.value ?? "";
  const session = token ? verifyAdminToken(token) : { valid: false };
  return Boolean(session.valid && session.role === "admin");
}

function validOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return true;
  try { return new URL(origin).host === host; } catch { return false; }
}

export async function GET(request: NextRequest) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Faqat Admin uchun." }, { status: 403 });
  try {
    const snapshot = await getServerFirestore().collection("academy_teachers").orderBy("createdAt", "desc").get();
    const teachers = snapshot.docs.map((doc) => {
      const data = doc.data();
      return { id: doc.id, login: data.login ?? doc.id, displayName: data.displayName ?? "", active: data.active !== false, createdAt: data.createdAt ?? null };
    });
    return NextResponse.json({ teachers });
  } catch (error) {
    console.error("Teacher list failed:", error);
    return NextResponse.json({ error: "Ustozlar bazasiga ulanib bo‘lmadi. Firebase server kalitini tekshiring." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Faqat Admin uchun." }, { status: 403 });
  if (!validOrigin(request)) return NextResponse.json({ error: "So‘rov manbasi tasdiqlanmadi." }, { status: 403 });
  let body: Record<string, unknown>;
  try {
    const raw = await request.json();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("invalid");
    body = raw as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Noto‘g‘ri so‘rov." }, { status: 400 });
  }
  const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
  const login = typeof body.login === "string" ? body.login.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const normalized = login.toLowerCase();
  if (displayName.length < 2 || displayName.length > 80) return NextResponse.json({ error: "Ustoz ismini to‘g‘ri kiriting." }, { status: 400 });
  if (!/^[a-zA-Z0-9._-]{3,32}$/.test(login)) return NextResponse.json({ error: "Login 3–32 belgi bo‘lsin; faqat lotin harflari, raqam, nuqta, _ yoki - ishlating." }, { status: 400 });
  if (password.length < 10 || password.length > 128) return NextResponse.json({ error: "Vaqtinchalik parol kamida 10 belgidan iborat bo‘lsin." }, { status: 400 });
  try {
    const db = getServerFirestore();
    const ref = db.collection("academy_teachers").doc(normalized);
    const exists = await ref.get();
    if (exists.exists) return NextResponse.json({ error: "Bu login band. Boshqa login tanlang." }, { status: 409 });
    const salt = crypto.randomBytes(16).toString("hex");
    const passwordHash = crypto.scryptSync(password, salt, 64).toString("hex");
    await ref.create({ login, displayName, salt, passwordHash, active: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    return NextResponse.json({ ok: true, teacher: { id: normalized, login, displayName, active: true } }, { status: 201 });
  } catch (error) {
    console.error("Teacher creation failed:", error);
    return NextResponse.json({ error: "Ustoz hisobi yaratilmadi. Firebase server kaliti va Firestore ruxsatlarini tekshiring." }, { status: 503 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Faqat Admin uchun." }, { status: 403 });
  if (!validOrigin(request)) return NextResponse.json({ error: "So‘rov manbasi tasdiqlanmadi." }, { status: 403 });
  try {
    const body = await request.json() as { login?: unknown; active?: unknown };
    const login = typeof body.login === "string" ? body.login.trim().toLowerCase() : "";
    if (!/^[a-z0-9._-]{3,32}$/.test(login) || typeof body.active !== "boolean") return NextResponse.json({ error: "Ma’lumotlar noto‘g‘ri." }, { status: 400 });
    const ref = getServerFirestore().collection("academy_teachers").doc(login);
    const snap = await ref.get();
    if (!snap.exists) return NextResponse.json({ error: "Ustoz topilmadi." }, { status: 404 });
    await ref.update({ active: body.active, updatedAt: new Date().toISOString() });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Teacher update failed:", error);
    return NextResponse.json({ error: "Ustoz holatini yangilab bo‘lmadi." }, { status: 503 });
  }
}
