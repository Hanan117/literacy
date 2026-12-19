import { auth } from "@/lib/auth/server";

export default auth.middleware({ loginUrl: "/login" });

export const config = {
  matcher: [
    "/katalog/:path*",
    "/koleksi/:path*",
    "/pengaturan/:path*",
    "/reviews/:path*",
    "/upload/:path*",
  ],
};
