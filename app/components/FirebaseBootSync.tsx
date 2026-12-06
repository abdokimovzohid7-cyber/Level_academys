"use client";

import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import GlobalSearchModal from "@/app/components/GlobalSearchModal";
import {
  applyAnnouncementsToLocalNotifications,
  confirmPaymentRecord,
  loadLocalAnnouncements,
  loadPaymentRecords,
  recalculateLocalGamification,
  rejectPaymentRecord,
} from "@/lib/academy-data";
import { auth, isGoogleAdminEmail, testConnection } from "@/lib/firebase-client";
import {
  confirmPaymentOrderInFirestore,
  ensureFirebaseUserReferral,
  loadBroadcastAnnouncementsFromFirestore,
  loadCourseBundlesFromFirestore,
  loadLeaderboardFromFirestore,
  loadUserBookmarksFromFirestore,
  loadUserCertificatesFromFirestore,
  loadUserGamificationFromFirestore,
  loadUserNotificationsFromFirestore,
  loadUserProgressFromFirestore,
  rejectPaymentOrderInFirestore,
  syncGamificationToFirestore,
  syncPublicCatalogFromFirestore,
  upsertFirebaseUserProfile,
} from "@/lib/firebase-sync";

export default function FirebaseBootSync() {
  useEffect(() => {
    testConnection().catch(() => {});
    syncPublicCatalogFromFirestore().catch(() => {});
    loadCourseBundlesFromFirestore(false).catch(() => {});
    loadBroadcastAnnouncementsFromFirestore(false).catch(() => {});
    loadLeaderboardFromFirestore(15).catch(() => {});

    const syncPendingOrdersFromTelegram = async () => {
      const pending = loadPaymentRecords().filter((p) => p.status === "pending");
      if (pending.length === 0) return;

      for (const order of pending.slice(0, 5)) {
        try {
          const res = await fetch(
            `/api/telegram/order-status?orderId=${encodeURIComponent(order.id)}`,
            {
              method: "GET",
              headers: { "X-Requested-With": "fetch" },
              cache: "no-store",
            },
          );
          if (!res.ok) continue;
          const data = (await res.json()) as {
            decision?: { status?: "confirmed" | "rejected"; note?: string } | null;
          };
          const decision = data.decision;
          if (!decision?.status) continue;

          if (decision.status === "confirmed") {
            confirmPaymentRecord(order.id);
            if (auth.currentUser && isGoogleAdminEmail(auth.currentUser.email)) {
              confirmPaymentOrderInFirestore({
                ...order,
                note: decision.note || order.note,
              }).catch(() => {});
            }
          } else if (decision.status === "rejected") {
            rejectPaymentRecord(order.id, decision.note);
            if (auth.currentUser && isGoogleAdminEmail(auth.currentUser.email)) {
              rejectPaymentOrderInFirestore(order, decision.note).catch(() => {});
            }
          }
        } catch {
          // Non-fatal
        }
      }
    };

    syncPendingOrdersFromTelegram();
    const timer = window.setInterval(syncPendingOrdersFromTelegram, 8000);

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) return;
      try {
        const portalUser = await upsertFirebaseUserProfile(firebaseUser);
        await Promise.all([
          loadUserProgressFromFirestore(firebaseUser.uid).catch(() => {}),
          loadUserCertificatesFromFirestore(firebaseUser.uid).catch(() => {}),
          loadUserNotificationsFromFirestore(firebaseUser.uid).catch(() => {}),
          loadUserBookmarksFromFirestore(firebaseUser.uid).catch(() => {}),
          loadUserGamificationFromFirestore(firebaseUser.uid).catch(() => {}),
          ensureFirebaseUserReferral(portalUser).catch(() => {}),
        ]);
        applyAnnouncementsToLocalNotifications(loadLocalAnnouncements(), portalUser);
        const res = recalculateLocalGamification(portalUser);
        await syncGamificationToFirestore(res.record).catch(() => {});
        await loadLeaderboardFromFirestore(15).catch(() => {});
      } catch (err) {
        console.warn("Firebase user sync warning:", err);
      }
    });

    return () => {
      window.clearInterval(timer);
      unsubscribe();
    };
  }, []);

  return <GlobalSearchModal />;
}
