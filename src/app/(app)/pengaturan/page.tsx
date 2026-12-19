import { redirect } from "next/navigation";
import SettingsView, {
  type FavoriteBook,
  type SettingsStats,
} from "@/components/settings/settings-view";
import { getAppUser } from "@/lib/auth/get-app-user";
import { resolveCoverUrl } from "@/lib/books/cover-url";
import { prisma } from "@/lib/prisma";
import {
  estimateReadingMinutes,
  formatReadingHours,
  readPrivacyMetadata,
} from "@/lib/settings";

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(value);
}

export default async function PengaturanPage() {
  const user = await getAppUser();

  if (!user) {
    redirect(`/login?returnTo=${encodeURIComponent("/pengaturan")}`);
  }

  const account = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      handle: true,
      bio: true,
      avatarUrl: true,
      privacy: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  const privacy = readPrivacyMetadata({ privacy: account?.privacy });

  const [progressRows, annotationCount, collectionRows] = await Promise.all([
    prisma.progress.findMany({
      where: { userId: user.id, book: { deletedAt: null } },
      select: {
        percentage: true,
        book: { select: { estimatedMinutes: true, pdfPageCount: true } },
      },
    }),
    prisma.bookmark.count({
      where: { userId: user.id, note: { not: null } },
    }),
    prisma.collectionItem.findMany({
      where: { userId: user.id, book: { deletedAt: null } },
      orderBy: { createdAt: "desc" },
      select: {
        book: {
          select: {
            id: true,
            slug: true,
            title: true,
            author: true,
            series: true,
            coverUrl: true,
          },
        },
      },
    }),
  ]);

  const readingMinutes = estimateReadingMinutes(
    progressRows.map((row) => ({
      percentage: Number(row.percentage),
      estimatedMinutes: row.book.estimatedMinutes,
      pageCount: row.book.pdfPageCount,
    }))
  );

  const favorites: FavoriteBook[] = collectionRows.map(({ book }) => ({
    id: book.id,
    slug: book.slug,
    title: book.title,
    author: book.author,
    series: book.series,
    cover: resolveCoverUrl(book.coverUrl),
  }));

  const stats: SettingsStats = {
    collections: favorites.length,
    readingHours: formatReadingHours(readingMinutes),
    annotations: annotationCount,
  };

  const emailPrefix = user.email.split("@")[0] || "pembaca";

  return (
    <SettingsView
      profile={{
        name: user.name?.trim() || emailPrefix,
        email: user.email,
        role: user.role,
        handle: account?.handle || emailPrefix,
        bio: account?.bio || "",
        avatarUrl: account?.avatarUrl || "",
        emailVerified: user.emailVerified,
        memberSince: formatDate(account?.createdAt ?? new Date()),
        updatedAtLabel: formatDate(account?.updatedAt ?? new Date()),
      }}
      stats={stats}
      favorites={favorites}
      privacy={privacy}
    />
  );
}
