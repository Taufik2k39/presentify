//src/component/AppShell.tsx
"use client"
import type { ReactNode } from "react"
import { usePathname } from "next/navigation"
import Sidebar from "@/components/Sidebar"
import Navbar from "@/components/Navbar"
type AppShellProps = {
  children: ReactNode
}
export default function AppShell({ children }: AppShellProps) {
  const pathname = usePathname()

  // Sembunyikan Sidebar & Navbar pada rute Autentikasi (UC-UI-01 s/d UC-UI-02) dan halaman root ("/")
  const hideSidebar =
    pathname === "/auth/login" ||
    pathname === "/auth/register" ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/"
  return (
    <div className="flex h-screen w-full overflow-hidden bg-linear-to-r from-pink-500 via-rose-500 to-red-500 dark:bg-linear-to-l dark:from-lime-500 dark:via-green-500 dark:to-emerald-500">
      {/* Sidebar Desktop (Tampil di md ke atas) */}
      {!hideSidebar && (
        <div className="fixed inset-y-0 left-0 z-30 hidden md:block">
          <Sidebar className="h-screen w-64" />
        </div>
      )}
      {/* Main Layout Area */}
      <div className={`flex h-full w-full flex-col ${hideSidebar ? "" : "md:pl-64"}`}>
        {/* Navbar Mobile */}
        {!hideSidebar && <Navbar />}
        {/* Area Konten Utama Halaman (UC-UI-03 s/d UC-UI-06) */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}