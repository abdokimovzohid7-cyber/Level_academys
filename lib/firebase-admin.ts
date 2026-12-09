import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

let cachedApp: App | null = null;

function getAdminApp(): App {
  if (cachedApp) return cachedApp;
  const existing = getApps()[0];
  if (existing) {
    cachedApp = existing;
    return existing;
  }
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON sozlanmagan.");
  let serviceAccount: Record<string, unknown>;
  try {
    serviceAccount = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON noto‘g‘ri JSON formatida.");
  }
  cachedApp = initializeApp({
    credential: cert(serviceAccount as unknown as Parameters<typeof cert>[0]),
    projectId: typeof serviceAccount.project_id === "string" ? serviceAccount.project_id : undefined,
  }, "level-academy-server");
  return cachedApp;
}

export function getServerFirestore() {
  const app = getAdminApp();
  const databaseId = process.env.FIREBASE_DATABASE_ID || "ai-studio-levelacademy-b0a0c900-6f25-455e-8159-6a89d32a4c4f";
  return getFirestore(app, databaseId);
}
