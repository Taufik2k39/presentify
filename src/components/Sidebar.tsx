//src/components/Sidebar.tsx
"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import {
  LayoutDashboard,
  Camera,
  FileText,
  User,
  LogOut,
  Sun,
  Moon,
  ScanFace,
} from "lucide-react"
import { useTheme } from "@/composable/useTheme"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Calendar } from "./ui/calendar"
import { Card } from "./ui/card"
import { Separator } from "./ui/separator"
type SidebarProps = {
  className?: string
}
export default function Sidebar({ className }: SidebarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [userId, setUserId] = useState<string | null>(null)
  const [isLoadingProfile, setIsLoadingProfile] = useState(true)
  const { theme, toggleTheme } = useTheme()
  useEffect(() => {
    const loadProfile = async () => {
      setIsLoadingProfile(true)
      try {
        const response = await fetch("/api/v1/auth/profile", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })
        if (!response.ok) {
          setUserId(null)
          return
        }
        const result = await response.json()
        setUserId(result?.data?.id ?? null)
      } catch {
        setUserId(null)
      } finally {
        setIsLoadingProfile(false)
      }
    }
    void loadProfile()
  }, [])
  const handleLogout = async () => {
    try {
      await fetch("/api/v1/auth/logout", { method: "POST" })
    } finally {
      router.push("/login")
      router.refresh()
    }
  }
  // Liquid glass style matching theme gradient
  const glassButtonClass =
    "mt-3 h-12 w-full justify-start rounded-xl px-4 text-sm font-semibold shadow-md " +
    "backdrop-blur-md bg-white/20 dark:bg-slate-900/40 " +
    "border border-white/30 dark:border-slate-700/50 text-slate-900 dark:text-slate-100 " +
    "hover:bg-white/40 dark:hover:bg-slate-800/60 transition-all duration-200"
  const isDashboardActive = pathname === "/dashboard"
  const isScannerActive = pathname === "/scanner"
  const isReportsActive = pathname === "/reports"
  const isProfileActive = pathname.startsWith("/profile")
  return (
    <aside
      className={cn(
        "flex shrink-0 flex-col border-r border-slate-200/50 dark:border-slate-800/50 " +
          "bg-linear-to-b from-slate-100/40 via-slate-50/30 to-slate-200/20 " +
          "dark:from-slate-950/50 dark:via-slate-900/40 dark:to-slate-950/35 backdrop-blur-xl p-4 overflow-y-auto",
        className
      )}
    >
      {/* Brand Logo & Title */}
      <div className="mb-6 flex items-center gap-2 px-2 pt-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md">
          <ScanFace className="h-6 w-6" />
        </div>
        <div className="flex flex-col">
          <span className="text-base font-bold text-slate-900 dark:text-white leading-tight">
            Presentify AI
          </span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">
            YOLOv26 series + ONNX Runtime + OpenCV + OpenVINO
          </span>
        </div>
      </div>
      <Separator className="mb-4 bg-slate-300/50 dark:bg-slate-800/50" />
      {/* Navigation Links (UC-UI-03 s/d UC-UI-06) */}
      <div className="flex-1 space-y-1">
        {/* UC-UI-03: Dashboard */}
        <Button
          asChild
          variant="ghost"
          className={cn(
            glassButtonClass,
            isDashboardActive ? "ring-2 ring-blue-500 bg-blue-500/20 text-blue-700 dark:text-blue-300" : ""
          )}
        >
          <Link href="/dashboard">
            <LayoutDashboard className="mr-2 h-4 w-4" />
            Dashboard
          </Link>
        </Button>
        {/* UC-UI-04: Live Scanner Kamera */}
        <Button
          asChild
          variant="ghost"
          className={cn(
            glassButtonClass,
            isScannerActive ? "ring-2 ring-emerald-500 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300" : ""
          )}
        >
          <Link href="/scanner">
            <Camera className="mr-2 h-4 w-4" />
            Scanner Kamera
          </Link>
        </Button>
        {/* UC-UI-05: Laporan & Histori Kedisiplinan */}
        <Button
          asChild
          variant="ghost"
          className={cn(
            glassButtonClass,
            isReportsActive ? "ring-2 ring-blue-500 bg-blue-500/20 text-blue-700 dark:text-blue-300" : ""
          )}
        >
          <Link href="/reports">
            <FileText className="mr-2 h-4 w-4" />
            Laporan Kedisiplinan
          </Link>
        </Button>
        {/* Profil User */}
        <Button
          asChild
          variant="ghost"
          disabled={isLoadingProfile}
          className={cn(
            glassButtonClass,
            isProfileActive ? "ring-2 ring-blue-500 bg-blue-500/20 text-blue-700 dark:text-blue-300" : ""
          )}
        >
          {/*/profile/[id]/page.tsx*/}
          <Link href={`/profile/${userId}`}>
            <User className="mr-2 h-4 w-4" />
            Profil Pengguna
          </Link>
        </Button>
      </div>
      <Separator className="my-4 bg-slate-300/50 dark:bg-slate-800/50" />
      {/* Widget Kalender */}
      <Suspense fallback={<div className="hidden h-72 rounded-lg bg-slate-200/60 md:block dark:bg-slate-800/60" />}>
        <Card className="hidden border-slate-200/60 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 p-1 md:block shadow-inner">
          <Calendar className="w-full rounded-lg" />
        </Card>
      </Suspense>
      {/* Tombol Logout */}
      <Button
        variant="ghost"
        onClick={handleLogout}
        className={cn(glassButtonClass, "mt-3 hover:bg-rose-500/20 hover:text-rose-600")}
      >
        <LogOut className="mr-2 h-4 w-4" />
        Keluar (Logout)
      </Button>
      {/* Theme Toggle Button */}
      <Button
        type="button"
        variant="ghost"
        onClick={toggleTheme}
        className={cn(glassButtonClass, "mt-2")}
      >
        {theme === "dark" ? <Moon className="mr-2 h-4 w-4" /> : <Sun className="mr-2 h-4 w-4" />}
        Mode: {theme === "dark" ? "Gelap" : "Terang"}
      </Button>
    </aside>
  )
}
