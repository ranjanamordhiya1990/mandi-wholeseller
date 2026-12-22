import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface User {
    id: string;
    phone?: string;
    shopName?: string | null;
  }

  interface Session {
    user: {
      id: string;
      wholesalerId: string;
      name?: string | null;
      phone?: string;
      shopName?: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    wholesalerId?: string;
    phone?: string;
    shopName?: string | null;
  }
}
