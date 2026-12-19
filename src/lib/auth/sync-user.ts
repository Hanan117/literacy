import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type SyncedUser = {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  avatarUrl: string | null;
  emailVerified: boolean;
};

type AuthUser = {
  id: string;
  email: string;
  name?: string | null;
  emailVerified?: boolean | null;
};

/**
 * Menjamin user Neon Auth punya baris di tabel `users` Prisma.
 * `id` memakai UID Neon Auth agar relasi Progress/Bookmark konsisten.
 * Nama dan peran yang sudah diubah di Prisma tidak ditimpa saat login ulang.
 */
export async function syncUserToPrisma(
  user: AuthUser,
  role: Role = Role.READER
): Promise<SyncedUser> {
  const email = user.email || `${user.id}@literacy.local`;
  const name = user.name?.trim() || email.split("@")[0] || null;

  const row = await prisma.user.upsert({
    where: { id: user.id },
    update: { email },
    create: { id: user.id, email, name, role },
    select: { id: true, email: true, name: true, role: true, avatarUrl: true },
  });

  return { ...row, emailVerified: Boolean(user.emailVerified) };
}
