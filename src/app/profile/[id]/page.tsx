// src/app/profile/[id]/page.tsx - Halaman Profil Pengguna
import { redirect } from "next/navigation"
import { connection } from "next/server"
import Link from "next/link"
import {
  Mail,
  ShieldCheck,
  CalendarDays,
  KeyRound,
  ArrowLeft,
  BadgeCheck,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { getCurrentUser, publicUser } from "@/lib/auth"
// Tipe data sesuai skema tabel `users` di PostgreSQL
interface UserProfile {
  id: string
  email: string
  name: string
  role: string
  createdAt: string
}
async function getAuthenticatedUser(): Promise<UserProfile | null> {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return null
    }
    return {
      ...publicUser(user),
      createdAt: user.createdAt.toISOString(),
    }
  } catch {
    return null
  }
}
function getInitials(name: string): string {
  return (name ?? "")
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}
export default async function ProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await connection()
  const { id } = await params
  const user = await getAuthenticatedUser()
  // Proteksi rute: redirect otomatis jika belum terautentikasi (UC-UI-01)
  if (!user) {
    redirect("/login")
  }
  // Pengguna hanya boleh melihat profilnya sendiri
  if (user.id !== id) {
    redirect(`/profile/${user.id}`)
  }
  const roleConfig: Record<string, { label: string; variant: "default" }> = {
    GURU: { label: "Guru", variant: "default" },
  }
  const currentRole = roleConfig[user.role] ?? {
    label: user.role,
    variant: "default" as const,
  }
  return (
    <div
      id="UC-UI-03"
      className="container mx-auto flex max-w-2xl flex-col gap-4 py-6"
    >
      {/* Tombol Kembali ke Dashboard */}
      <div>
        <Button asChild variant="ghost" size="sm" className="gap-2">
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Dashboard
          </Link>
        </Button>
      </div>
      {/* Kartu Utama Profil Pengguna */}
      <Card className="w-full shadow-sm">
        <CardHeader className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <Avatar className="h-20 w-20 border-2 border-primary/20">
            <AvatarFallback className="bg-primary/10 text-xl font-bold text-primary">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <CardTitle className="text-2xl font-bold tracking-tight">
                {user.name}
              </CardTitle>
              <BadgeCheck className="h-5 w-5 text-blue-600" />
            </div>
            <CardDescription>
              Akun Pengelola Sistem Presensi & Kedisiplinan Siswa Otomatis
            </CardDescription>
            <div className="pt-1">
              <Badge variant={currentRole.variant}>{currentRole.label}</Badge>
            </div>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="grid gap-4 pt-6">
          {/* Field ID Pengguna */}
          <div className="grid gap-1.5 rounded-lg border bg-muted/40 p-3.5">
            <Label className="flex items-center gap-2 text-xs text-muted-foreground">
              <KeyRound className="h-3.5 w-3.5" />
              ID Pengguna (UUID)
            </Label>
            <p className="font-mono text-sm font-medium">{user.id}</p>
          </div>
          {/* Field Email */}
          <div className="grid gap-1.5 rounded-lg border bg-muted/40 p-3.5">
            <Label className="flex items-center gap-2 text-xs text-muted-foreground">
              <Mail className="h-3.5 w-3.5" />
              Alamat Email Terdaftar
            </Label>
            <p className="text-sm font-medium">{user.email}</p>
          </div>
          {/* Grid Hak Akses & Tanggal Terdaftar */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5 rounded-lg border bg-muted/40 p-3.5">
              <Label className="flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5" />
                Role Hak Akses
              </Label>
              <p className="text-sm font-medium">{user.role}</p>
            </div>
            <div className="grid gap-1.5 rounded-lg border bg-muted/40 p-3.5">
              <Label className="flex items-center gap-2 text-xs text-muted-foreground">
                <CalendarDays className="h-3.5 w-3.5" />
                Akun Dibuat Pada
              </Label>
              <p className="text-sm font-medium">
                {new Date(user.createdAt).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
        </CardContent>
        <Separator />
        <CardFooter className="flex flex-col items-center justify-between gap-3 pt-4 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            Sesi autentikasi aktif menggunakan JWT HttpOnly Cookie.
          </p>
          {user.role === "GURU" && (
            <Button asChild variant="default" size="sm">
              <Link href="/settings">Kelola Akun & Sistem</Link>
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  )
}
// src/app/profile/page.tsx - Halaman Profil Pengguna