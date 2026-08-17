import type { ReactNode } from "react";
import "./styles.css";

export const metadata = {
  title: "Website Intelligence Dashboard",
  description: "Phase 1 dashboard shell"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
