import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import { CaseStudiesProvider } from "@/components/case-studies/case-studies-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export default function CaseStudiesLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div
      className={`${inter.variable} min-h-full`}
      style={{ fontFamily: "var(--font-inter), sans-serif" }}
    >
      <CaseStudiesProvider>{children}</CaseStudiesProvider>
    </div>
  );
}
