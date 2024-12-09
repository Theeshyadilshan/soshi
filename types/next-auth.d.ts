import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      image: string | null;
      name: string;
      id: number;
      createdAt: Date;
      username: string;
      email: string;
      password: string;
      isAdmin:boolean
    };
  }
}
