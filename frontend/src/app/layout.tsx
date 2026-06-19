import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OmniCare AI — AI-Powered Doctor Consultant",
  description: "Bilingual (Tamil + English) AI healthcare assistant with chat, voice input, image processing, and doctor dashboard. Get instant health guidance powered by local AI.",
  keywords: "healthcare, AI, doctor, consultant, Tamil, English, bilingual, telemedicine",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
