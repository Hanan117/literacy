import { Role } from "@prisma/client";
import { getAppUser } from "@/lib/auth/get-app-user";

/**
 * Ambil user yang sedang login dan pastikan role-nya ADMIN.
 * Dipakai di Route Handler agar otorisasi tidak bergantung pada UI.
 */
export async function getAdminUser() {
  const user = await getAppUser();
  return user?.role === Role.ADMIN ? user : null;
}
