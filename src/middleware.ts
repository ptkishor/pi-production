import { withAuth } from "next-auth/middleware";

export default withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      const p = req.nextUrl.pathname;
      if (p.startsWith("/admin")) return token?.role === "OWNER";
      if (p.startsWith("/portal")) return !!token;
      return true;
    },
  },
});

export const config = {
  matcher: ["/admin/:path*", "/portal/:path*"],
};
