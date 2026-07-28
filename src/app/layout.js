import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/layout/Sidebar";
import AnimatedBackground from "@/components/layout/AnimatedBackground";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "AI GameContent — Marketing Automation Platform",
  description:
    "Generate compelling marketing content for your games using AI-powered n8n workflows. Create ad copy, social posts, blog articles, emails, and video scripts in minutes.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full flex font-sans bg-bg-primary text-text-primary">
        <AnimatedBackground />
        <Sidebar />
        <main className="flex-1 ml-65 relative z-10 min-h-screen transition-all duration-300">
          <div className="p-8 max-w-7xl mx-auto">{children}</div>
        </main>
      </body>
    </html>
  );
}
