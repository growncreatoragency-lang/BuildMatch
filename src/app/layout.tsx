import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BuildMatch — Where builders get paid",
  description:
    "The trust-first marketplace for freelancers and vibe coders. Prove your skill through shipped work. Zero fees for builders.",
  keywords: ["freelance", "vibe coding", "developers", "marketplace", "no fees"],
  openGraph: {
    title: "BuildMatch — Where builders get paid",
    description: "Trust-first marketplace for vibe coders and freelancers.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-white text-slate-900 min-h-screen">
        {children}
      </body>
    </html>
  );
}
