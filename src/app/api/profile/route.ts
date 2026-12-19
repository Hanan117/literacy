import { NextResponse } from "next/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { prisma } from "@/lib/prisma";
import { validatePrivacyInput, validateProfileInput } from "@/lib/settings";

/**
 * Perbarui identitas redaksi atau preferensi privasi.
 * Semua data disimpan di tabel `users` Prisma (sumber kebenaran profil).
 */
export async function PATCH(req: Request) {
  const user = await getAppUser();
  if (!user) {
    return NextResponse.json(
      { error: "Masuk untuk memperbarui profil." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Permintaan tidak valid." },
      { status: 400 }
    );
  }

  if (body && typeof body === "object" && "privacy" in body) {
    const validation = validatePrivacyInput((body as { privacy: unknown }).privacy);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { privacy: validation.value },
    });

    return NextResponse.json({ privacy: validation.value });
  }

  const validation = validateProfileInput(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const { name, handle, bio } = validation.value;

  await prisma.user.update({
    where: { id: user.id },
    data: { name, handle, bio },
  });

  return NextResponse.json({ user: { name, handle, bio } });
}
