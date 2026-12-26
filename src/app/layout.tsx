import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Oracle EBS HCM Accelerator",
  description:
    "A modular Oracle E-Business Suite R12.2 HCM diagnostic workspace using anonymized sample data.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
