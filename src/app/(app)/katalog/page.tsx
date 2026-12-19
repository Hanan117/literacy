import { Role } from "@prisma/client";
import CatalogView from "@/components/catalog/catalog-view";
import { getAppUser } from "@/lib/auth/get-app-user";
import { resolveCoverUrl } from "@/lib/books/cover-url";
import { prisma } from "@/lib/prisma";
import {
  formatReadingDuration,
  type CatalogBook,
  type CatalogCategory,
} from "@/lib/data/catalog";

export default async function KatalogPage() {
  const user = await getAppUser();
  const isAdmin = user?.role === Role.ADMIN;

  const [books, categories, savedItems] = await Promise.all([
    prisma.book.findMany({
      where: {
        deletedAt: null,
        ...(isAdmin ? {} : { isPublished: true }),
      },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    user
      ? prisma.collectionItem.findMany({
          where: { userId: user.id },
          select: { bookId: true },
        })
      : Promise.resolve([]),
  ]);

  const catalogBooks: CatalogBook[] = books.map((book) => ({
    id: book.id,
    slug: book.slug,
    title: book.title,
    author: book.author,
    category: book.category?.name ?? "Tanpa Kategori",
    categorySlug: book.category?.slug ?? null,
    series: book.series,
    duration: formatReadingDuration(book.estimatedMinutes, book.pdfPageCount),
    synopsis: book.synopsis,
    cover: resolveCoverUrl(book.coverUrl),
    isPublished: book.isPublished,
  }));

  const catalogCategories: CatalogCategory[] = categories.map((category) => ({
    slug: category.slug,
    name: category.name,
  }));

  const spotlight =
    catalogBooks.find((book) => book.isPublished) ??
    (isAdmin ? catalogBooks[0] : undefined) ??
    null;

  return (
    <CatalogView
      books={catalogBooks}
      categories={catalogCategories}
      spotlight={spotlight}
      isAdmin={isAdmin}
      isAuthenticated={Boolean(user)}
      savedBookIds={savedItems.map((item) => item.bookId)}
    />
  );
}
