import type { ReactNode } from "react";
import "./styles.css";

export const metadata = {
  title: "Demo Site",
  description: "Demo website for Website Intelligence tracking"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
