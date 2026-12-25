import "next-auth";

declare module "next-auth" {
  interface Session {
    authProvider?: string;
    user: {
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}
