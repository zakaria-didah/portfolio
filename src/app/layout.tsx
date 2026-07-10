import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Zakaria Didah — Full-Stack Developer & Systems Engineer",
  description:
    "Portfolio of Zakaria Didah — Full-Stack Developer specializing in low-level systems, DevOps, and AI solutions. Based in Morocco.",
  keywords: [
    "Zakaria Didah",
    "Full-Stack Developer",
    "Software Engineer",
    "1337",
    "UM6P",
    "React",
    "NestJS",
    "Go",
    "Systems Programming",
    "Morocco",
  ],
  authors: [{ name: "Zakaria Didah" }],
  openGraph: {
    title: "Zakaria Didah — Full-Stack Developer",
    description:
      "Full-Stack Developer specializing in low-level systems, DevOps, and AI solutions.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}