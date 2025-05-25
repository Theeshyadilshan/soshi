import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { signInUser } from "@/actions/user";

export type AdapterUser = {
  id: string;
  email: string;
  password: string;
  name: string;
  username: string;
  image: string | null;
  isAdmin: boolean;
};

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: {
          label: "Email",
          type: "text",
          placeholder: "your-email@example.com",
        },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        if (!credentials) return null;

        const response = await signInUser({
          email: credentials.email,
          password: credentials.password,
        });

        if (response?.success && response.user) {
          return {
            id: response.user.id.toString(),
            name: response.user.name,
            username: response.user.username,
            email: response.user.email,
            image: response.user.image,
            isAdmin: response.user.isAdmin,
          };
        }

        throw new Error(response?.error || "Invalid email or password");
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (token.user) {
        session.user = token.user;
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.user = user as AdapterUser;
      }
      return token;
    },
  },
  pages: {
    signIn: "/signin",
  },
  cookies: {
    csrfToken: {
      name: "next-auth.csrf-token",
      options: {
        httpOnly: true, 
        secure: process.env.NODE_ENV === "production", 
        sameSite: "lax", 
        path: "/",
      },
    },
  },
};

export default NextAuth(authOptions);