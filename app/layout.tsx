import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mini HR Admin",
  description: "Mini HR system with Spring Boot + Next.js",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-100 min-h-screen ">
        <div className="min-h-screen flex items-center justify-center bg-gray-100 px-10 py-5">
          {children}
        </div>
      </body>
    </html>
  );
}
