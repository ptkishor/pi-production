import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      role: "OWNER" | "CLIENT";
      clientId: string | null;
    };
  }

  interface User {
    id: string;
    role: "OWNER" | "CLIENT";
    clientId: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: "OWNER" | "CLIENT";
    clientId?: string | null;
  }
}
