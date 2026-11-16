import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import { MaterialsProvider } from "@/components/learning/materials-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export default function LearningMaterialLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div
      className={`${inter.variable} min-h-full`}
      style={{ fontFamily: "var(--font-inter), sans-serif" }}
    >
      <MaterialsProvider>{children}</MaterialsProvider>
    </div>
  );
}
