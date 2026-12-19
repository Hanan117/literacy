import { auth } from "@/lib/auth/server";
import { syncUserToPrisma, type SyncedUser } from "@/lib/auth/sync-user";

/**
 * Ambil user yang sedang login sekaligus menjamin baris Prisma-nya ada.
 * Dipakai layout yang membutuhkan data user untuk `AppShell`.
 */
export async function getAppUser(): Promise<SyncedUser | null> {
  const { data } = await auth.getSession();
  if (!data?.user) return null;
  return syncUserToPrisma(data.user);
}
