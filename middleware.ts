export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/prices/:path*",
    "/products/:path*",
    "/retailers/:path*",
    "/bills/:path*",
    "/payments/:path*",
    "/ledger/:path*",
    "/reports/:path*",
  ],
};
