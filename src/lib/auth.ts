import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { db } from "@/lib/db";
import { normalizeMobile } from "@/lib/utils";
import bcrypt from "bcryptjs";

export const { handlers, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        mobile: { label: "Mobile Number", type: "text" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        try {
          const rawMobile = (credentials?.mobile as string) || "";
          const password = (credentials?.password as string) || "";

          if (!rawMobile || !password) {
            return null;
          }

          const mobile = normalizeMobile(rawMobile);

          const admin = (await db.prepare(
            "SELECT id, shop_id, mobile, password_hash, name, role FROM admin_users WHERE mobile = ? AND is_active = 1"
          ).get(mobile)) as any;

          if (!admin) {
            return null;
          }

          const isPasswordValid = bcrypt.compareSync(password, admin.password_hash);

          if (!isPasswordValid) {
            return null;
          }

          return {
            id: admin.id,
            mobile: admin.mobile,
            name: admin.name,
            shopId: admin.shop_id,
            role: admin.role as "super_admin" | "shop_admin",
          };
        } catch (error) {
          console.error("Auth error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.shopId = (user as any).shopId;
        token.role = (user as any).role;
        token.mobile = (user as any).mobile;
      }
      return token;
    },
    async session({ session, token }) {
      (session.user as any).id = token.id;
      (session.user as any).shopId = token.shopId;
      (session.user as any).role = token.role;
      (session.user as any).mobile = token.mobile;
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: { strategy: "jwt" },
  secret: process.env.AUTH_SECRET,
  // App runs behind nginx (reverse proxy) — trust the incoming Host header
  trustHost: true,
});
