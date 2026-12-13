import "./style.css";
import "./warm-theme.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Zuolingo – Learn a language for free",
  description: "Build a daily Spanish habit with bite-sized lessons.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

