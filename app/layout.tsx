import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: {
    default: "OAuth Path — OAuth app setup guides for AI agent builders",
    template: "%s · OAuth Path",
  },
  description:
    "Researched OAuth app setup guides and a live agent that writes one for any app: effort, approval wait, blockers, and what an agent can do versus what needs a human.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <Nav />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
