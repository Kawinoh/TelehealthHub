import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TechHealth Hub - Connecting Care Digitally in Luo Nyanza",
  description: "Digital healthcare platform connecting pharmacies, clinics, and patients through teleconsultations, e-prescriptions, and medicine delivery in Luo Nyanza, Kenya.",
  keywords: ["telemedicine", "healthcare", "Kenya", "Luo Nyanza", "e-prescription", "teleconsultation", "pharmacy", "digital health"],
  authors: [{ name: "TechHealth Hub" }],
  openGraph: {
    title: "TechHealth Hub - Digital Healthcare for Luo Nyanza",
    description: "Access quality healthcare remotely. Consult doctors, get prescriptions, and order medicines delivered to your doorstep.",
    type: "website",
    locale: "en_KE",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
