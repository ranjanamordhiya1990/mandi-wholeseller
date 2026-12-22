import { NextAuthOptions, getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        phone: { label: "Phone", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.phone || !credentials?.password) {
          return null;
        }

        const wholesaler = await prisma.wholesaler.findUnique({
          where: { phone: credentials.phone },
        });
        if (!wholesaler) return null;
        const valid = await bcrypt.compare(
          credentials.password,
          wholesaler.password
        );
        if (!valid) return null;

        return {
          id: wholesaler.id,
          name: wholesaler.name,
          phone: wholesaler.phone,
          shopName: wholesaler.shopName,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.wholesalerId = user.id;
        token.phone = user.phone;
        token.shopName = user.shopName;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.wholesalerId as string;
        session.user.wholesalerId = token.wholesalerId as string;
        session.user.phone = token.phone as string;
        session.user.shopName = token.shopName as string | null;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export async function getSession() {
  return getServerSession(authOptions);
}

export async function requireWholesalerId(): Promise<string> {
  const session = await getSession();
  if (!session?.user?.wholesalerId) {
    throw new Error("UNAUTHORIZED");
  }
  return session.user.wholesalerId;
}
