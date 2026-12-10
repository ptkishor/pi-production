import { NextAuthOptions, getServerSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "./prisma";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(c) {
        if (!c?.email || !c.password) return null;
        const user = await db.user.findUnique({
          where: { email: c.email.trim().toLowerCase() },
          include: { client: true },
        });
        if (!user || !(await bcrypt.compare(c.password, user.passwordHash))) {
          return null;
        }
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          clientId: user.client?.id ?? null,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.clientId = user.clientId;
      }
      return token;
    },
    session({ session, token }) {
      session.user.role = token.role ?? "CLIENT";
      session.user.clientId = token.clientId ?? null;
      session.user.id = token.sub ?? "";
      return session;
    },
  },
};

export const getSession = () => getServerSession(authOptions);

export async function requireOwner() {
  const s = await getSession();
  if (s?.user?.role !== "OWNER") throw new Error("Unauthorised");
  return s;
}

export async function requireClient() {
  const s = await getSession();
  const clientId = s?.user?.clientId;
  if (!clientId) throw new Error("Unauthorised");
  return clientId;
}
