import type { Metadata } from "next";
import "./globals.css";
import FloatingNavbar from "@/components/layout/FloatingNavbar";
import { AuthProvider } from "@/context/AuthContext";
import AuthGuard from "@/components/auth/AuthGuard";

export const metadata: Metadata = {
  title: "PBP Journal - Quản lý Tài chính Cá nhân",
  description: "Ứng dụng quản lý tiền vào, tiền ra & chi tiêu cá nhân thông minh",
  icons: {
    icon: "/logo/favicon.png",
    shortcut: "/logo/favicon.png",
    apple: "/logo/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="bg-[#FAF7F2] text-[#1C1917] antialiased selection:bg-[#DCFCE7] selection:text-[#14532D]">
        <AuthProvider>
          <AuthGuard>
            <div className="min-h-screen flex flex-col bg-[#FAF7F2] overflow-x-hidden">
              {/* Full-Width Horizontal Navbar */}
              <FloatingNavbar />

              {/* Main Workspace */}
              <main className="flex-1 pt-5 sm:pt-7 pb-12 sm:pb-16 px-3 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full">
                {children}
              </main>
            </div>
          </AuthGuard>
        </AuthProvider>
      </body>
    </html>
  );
}
