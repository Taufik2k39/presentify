import Link from "next/link"
import {
  ArrowRight,
  Camera,
  ChartNoAxesCombined,
  Check,
  ClipboardCheck,
  GraduationCap,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
const features = [
  {
    icon: Camera,
    title: "Pemindaian langsung",
    description:
      "Periksa atribut seragam siswa menggunakan kamera dalam beberapa langkah.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Ringkasan kedisiplinan",
    description:
      "Pantau kehadiran dan kelengkapan atribut siswa dari satu dashboard.",
  },
  {
    icon: ClipboardCheck,
    title: "Riwayat pemeriksaan",
    description:
      "Tinjau hasil pemeriksaan sebelumnya sebagai bahan evaluasi sekolah.",
  },
]
const steps = [
  {
    number: "01",
    title: "Buka scanner",
    description: "Akses kamera dari halaman scanner untuk memulai pemeriksaan.",
  },
  {
    number: "02",
    title: "Periksa atribut",
    description: "Sistem membantu mengenali atribut seragam dari gambar kamera.",
  },
  {
    number: "03",
    title: "Tinjau hasil",
    description: "Lihat status pemeriksaan dan pantau ringkasannya di dashboard.",
  },
]
export default function Home() {
  return (
    <div className="mx-auto w-full max-w-7xl overflow-hidden rounded-3xl border bg-background shadow-sm">
      <header className="flex items-center justify-between border-b px-5 py-4 sm:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="Presentify AI">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ScanFace className="size-5" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-sm font-semibold tracking-tight">
              Presentify AI
            </span>
            <span className="block text-xs text-muted-foreground">
              Presensi & kedisiplinan siswa
            </span>
          </span>
        </Link>
        <Button asChild variant="outline" size="sm">
          <Link href="/login">Masuk</Link>
        </Button>
      </header>
      <main>
        <section className="grid items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:px-14 lg:py-20">
          <div className="max-w-2xl">
            <Badge variant="secondary" className="gap-1.5 rounded-full px-3 py-1">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Teknologi AI untuk lingkungan sekolah
            </Badge>
            <h1 className="mt-6 text-4xl leading-[1.08] font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Presensi lebih cerdas,
              <span className="mt-1 block text-primary">
                sekolah lebih siap.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              Bantu sekolah memantau kehadiran dan kedisiplinan seragam siswa
              melalui pengenalan visual berbasis YOLOv26 series dan didukung ONNX Runtime, OpenCV, dan OpenVINO.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-11">
                <Link href="/dashboard">
                  Jelajahi dashboard
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-11">
                <Link href="/scanner">
                  <Camera className="size-4" aria-hidden="true" />
                  Buka live scanner
                </Link>
              </Button>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <Check className="size-4 text-primary" aria-hidden="true" />
                Alur pemeriksaan praktis
              </span>
              <span className="inline-flex items-center gap-2">
                <Check className="size-4 text-primary" aria-hidden="true" />
                Ringkasan dalam satu tempat
              </span>
            </div>
          </div>
          <Card className="mx-auto w-full max-w-lg shadow-lg shadow-foreground/5">
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div>
                <CardTitle className="text-base">Pemeriksaan atribut</CardTitle>
                <CardDescription className="mt-1">
                  Ilustrasi hasil pengenalan
                </CardDescription>
              </div>
              <Badge
                variant="secondary"
                className="shrink-0 gap-1.5 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              >
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Siap digunakan
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="relative flex min-h-64 items-center justify-center overflow-hidden rounded-xl bg-slate-950 p-6 text-white dark:bg-slate-900">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-20 bg-[linear-gradient(rgba(255,255,255,.15)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.15)_1px,transparent_1px)] bg-size-[28px_28px]"
                />
                <div className="relative flex size-40 items-center justify-center rounded-full border border-sky-300/30 bg-sky-300/10">
                  <div className="absolute inset-3 rounded-full border border-dashed border-sky-200/40" />
                  <div className="flex size-24 items-center justify-center rounded-2xl border border-sky-200/30 bg-sky-200/10 text-sky-200">
                    <GraduationCap
                      className="size-12"
                      strokeWidth={1.4}
                      aria-hidden="true"
                    />
                  </div>
                  <Badge className="absolute -top-2 right-1 shadow-sm">
                    Atribut terdeteksi
                  </Badge>
                  <Badge
                    variant="secondary"
                    className="absolute -bottom-2 left-0 shadow-sm"
                  >
                    Pemeriksaan visual
                  </Badge>
                </div>
                <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 text-xs text-slate-300">
                  <ScanFace className="size-3.5" aria-hidden="true" />
                  Presentify AI
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border bg-muted/40 p-3">
                  <div className="flex items-center gap-2 text-xs font-medium">
                    <ShieldCheck
                      className="size-4 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    Kelengkapan atribut
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Tinjau status dari hasil scan
                  </p>
                </div>
                <div className="rounded-xl border bg-muted/40 p-3">
                  <div className="flex items-center gap-2 text-xs font-medium">
                    <Users
                      className="size-4 text-primary"
                      aria-hidden="true"
                    />
                    Data siswa
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Pantau melalui dashboard
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
        <section className="border-y bg-muted/30 px-5 py-12 sm:px-8 sm:py-14 lg:px-14">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">
              Fitur utama
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Semua kebutuhan pemantauan, lebih mudah dijangkau
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
              Dari pemeriksaan kamera hingga evaluasi kedisiplinan, kelola alur
              kerja sekolah dengan lebih terarah.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <Card key={title} className="transition-shadow hover:shadow-md">
                <CardHeader>
                  <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <CardTitle className="mt-2 text-base">{title}</CardTitle>
                  <CardDescription className="leading-6">
                    {description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>
        <section className="px-5 py-12 sm:px-8 sm:py-14 lg:px-14">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold tracking-widest text-primary uppercase">
                Cara kerja
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                Mulai dari kamera, lanjut ke insight
              </h2>
              <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
                Proses pemeriksaan dirancang agar hasil lebih mudah ditinjau
                dan menjadi bahan evaluasi kedisiplinan.
              </p>
              <Button asChild variant="link" className="mt-3 h-auto px-0">
                <Link href="/reports">
                  Lihat laporan
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {steps.map((step) => (
                <Card key={step.number}>
                  <CardHeader>
                    <Badge variant="outline" className="w-fit">
                      {step.number}
                    </Badge>
                    <CardTitle className="mt-3 text-sm">{step.title}</CardTitle>
                    <CardDescription className="text-xs leading-5">
                      {step.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>
        <section className="px-5 pb-8 sm:px-8 lg:px-14">
          <Card className="border-primary/20 bg-primary text-primary-foreground">
            <CardContent className="flex flex-col items-start justify-between gap-5 p-6 sm:p-8 md:flex-row md:items-center">
              <div>
                <p className="text-xs font-semibold tracking-widest text-primary-foreground/70 uppercase">
                  Presentify AI
                </p>
                <h2 className="mt-2 text-xl font-bold sm:text-2xl">
                  Siap melihat kondisi sekolah dengan lebih jelas?
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-primary-foreground/75">
                  Masuk ke dashboard atau mulai pemeriksaan melalui live
                  scanner.
                </p>
              </div>
              <Button
                asChild
                variant="secondary"
                size="lg"
                className="h-11 shrink-0"
              >
                <Link href="/dashboard">
                  Mulai sekarang
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </main>
      <footer className="flex flex-col gap-2 border-t px-5 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-14">
        <span>Presentify AI</span>
        <span>Presensi dan kedisiplinan siswa berbasis AI</span>
      </footer>
    </div>
  )
}