import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BPC Resurrection — SAP BPC Migration Planner",
  description:
    "Map your SAP BPC landscape to Group Reporting and SAC Planning, score migration readiness, and generate a phased effort plan.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
