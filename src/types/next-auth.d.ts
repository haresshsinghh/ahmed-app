import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email?: string;
      name?: string;
      shopId?: string;
      role?: "super_admin" | "shop_admin";
    };
  }

  interface User {
    id: string;
    email?: string;
    name?: string;
    shopId?: string;
    role?: "super_admin" | "shop_admin";
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    email?: string;
    name?: string;
    shopId?: string;
    role?: "super_admin" | "shop_admin";
  }
}
