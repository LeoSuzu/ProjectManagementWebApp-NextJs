import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      role: "CUSTOMER" | "TRAINEE" | "PROJECT_MANAGER" | "ADMIN";
    };
  }

  interface User {
    role: "CUSTOMER" | "TRAINEE" | "PROJECT_MANAGER" | "ADMIN";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: "CUSTOMER" | "TRAINEE" | "PROJECT_MANAGER" | "ADMIN";
  }
}
