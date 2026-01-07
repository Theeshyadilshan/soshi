import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import NextAuthProvider from "@/providers/NextAuthProvider";
import { Toaster } from "@/components/ui/toaster";
import QueryProvider from "@/providers/QueryProvider";
import AuthDialog from "@/components/AuthDialog";
import Notifications from "@/components/Notifications";

const poppins = Poppins({
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: "%s | Soshi",
    default: "Soshi",
  },
  description:
    "Soshi is the social media platform where you can connect, share, and discover content with your friends and community. Join the conversation and stay connected!",
  metadataBase: new URL(process.env.BASE_URL ?? ""),
  openGraph: {
    title: "Soshi",
    description:
      "Soshi is the social media platform where you can connect, share, and discover content with your friends and community.",
    url: process.env.BASE_URL,
    type: "website",
    images: [
      {
        url: "/assets/og-soshi.png",
        width: 1200,
        height: 630,
        alt: "Soshi social media preview image",
      },
    ],
  },
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${poppins.className} antialiased`}>
        <NextAuthProvider>
          <QueryProvider>
            <NuqsAdapter>
              <AuthDialog />
              <Notifications/>
              <Toaster />
              {children}
            </NuqsAdapter>
          </QueryProvider>
        </NextAuthProvider>
      </body>
    </html>
  );
}
