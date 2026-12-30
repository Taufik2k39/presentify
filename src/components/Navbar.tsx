//src/components/Navbar.tsx
"use client"
import { Menu, ScanFace, Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import Sidebar from "@/components/Sidebar"
export default function Navbar() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/30 px-4 backdrop-blur-md md:hidden">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
          <ScanFace className="h-5 w-5" />
        </div>
        <h1 className="text-lg font-bold text-slate-900 dark:text-white">
          Presentify AI
        </h1>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <Bell className="h-5 w-5 text-slate-600 dark:text-slate-400" />
        </Button>
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="w-64 max-w-[85vw] border-0 bg-transparent p-0 shadow-none"
            showCloseButton={false}
          >
            <SheetTitle className="sr-only">Menu Navigasi</SheetTitle>
            <SheetDescription className="sr-only">
              Buka navigasi antarmuka presensi dan kedisiplinan
            </SheetDescription>
            <Sidebar className="h-full w-full" />
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
