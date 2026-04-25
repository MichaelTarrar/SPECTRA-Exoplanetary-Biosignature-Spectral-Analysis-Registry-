import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";
import NavBar from "@/components/NavBar";

export const metadata: Metadata = {
  title: "SPECTRA — Biosignature Registry",
  description: "Exoplanetary Atmospheric Spectral Analysis Platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">
        <div className="min-h-screen flex flex-col">
          <NavBar />
          <main className="flex-1 px-4 md:px-8 py-8 max-w-[1400px] mx-auto w-full">
            {children}
          </main>
        </div>
        <Toaster
          theme="dark"
          toastOptions={{
            style: {
              background: "rgba(2, 4, 8, 0.95)",
              border: "1px solid rgba(99, 228, 200, 0.2)",
              color: "#e8f0f8",
              fontFamily: "'Syne', sans-serif",
            },
          }}
        />
      </body>
    </html>
  );
}
