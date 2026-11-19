import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import { AIConversationProvider } from "@/components/screening/ai-conversation-provider";
import { ScreeningProvider } from "@/components/screening/screening-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export default function ScreeningLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div
      className={`${inter.variable} min-h-full`}
      style={{ fontFamily: "var(--font-inter), sans-serif" }}
    >
      <ScreeningProvider>
        <AIConversationProvider>{children}</AIConversationProvider>
      </ScreeningProvider>
    </div>
  );
}
