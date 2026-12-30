// src/types/useCaseUI.ts
export type UseCaseUICode =
  | "UC-UI-01"
  | "UC-UI-02"
  | "UC-UI-03"
  | "UC-UI-04"
  | "UC-UI-05"
  | "UC-UI-06";

export type DatabaseTableName =
  | "users"
  | "attendance_records"
  | "detection_logs"
  | "discipline_records";

export interface UseCaseUIDefinition {
  code: UseCaseUICode;
  name: string;
  route: string;
  componentPath: string;
  actor: ("GURU")[];
  description: string;
  apiEndpoints: {
    method: "GET" | "POST" | "PUT" | "DELETE";
    path: string;
  }[];
  relatedTables: DatabaseTableName[];
  requiresAuth: boolean;
}

export const USE_CASE_UI_REGISTRY: Record<UseCaseUICode, UseCaseUIDefinition> = {
  "UC-UI-01": {
    code: "UC-UI-01",
    name: "Autentikasi Pengguna (Login)",
    route: "/login",
    componentPath: "src/app/(auth)/login/page.tsx",
    actor: ["GURU"],
    description: "Gerbang masuk sistem menggunakan email dan kata sandi dengan sesi JWT HttpOnly Cookie.",
    apiEndpoints: [
      { method: "POST", path: "/api/v1/auth/login" },
      { method: "POST", path: "/api/v1/auth/logout" },
    ],
    relatedTables: ["users"],
    requiresAuth: false,
  },
  "UC-UI-02": {
    code: "UC-UI-02",
    name: "Registrasi Akun Guru",
    route: "/register",
    componentPath: "src/app/(auth)/register/page.tsx",
    actor: ["GURU"],
    description: "Pendaftaran akun pengelola baru ke dalam sistem presensi dan kedisiplinan.",
    apiEndpoints: [
      { method: "POST", path: "/api/v1/auth/register" },
    ],
    relatedTables: ["users"],
    requiresAuth: false,
  },
  "UC-UI-03": {
    code: "UC-UI-03",
    name: "Profil & Informasi Sesi Pengguna",
    route: "/profile",
    componentPath: "src/app/(auth)/profile/page.tsx",
    actor: ["GURU"],
    description: "Menampilkan identitas UUID, email, role hak akses, dan status sesi pengguna aktif.",
    apiEndpoints: [
      { method: "GET", path: "/api/v1/auth/profile" },
    ],
    relatedTables: ["users"],
    requiresAuth: true,
  },
  "UC-UI-04": {
    code: "UC-UI-04",
    name: "Dashboard Metrik Kedisiplinan",
    route: "/dashboard",
    componentPath: "src/app/dashboard/page.tsx",
    actor: ["GURU"],
    description: "Ringkasan KPI kehadiran harian, tren 5 hari, rasio kelengkapan atribut, dan keterlambatan.",
    apiEndpoints: [
      { method: "GET", path: "/api/v1/dashboard/summary" },
      { method: "GET", path: "/api/v1/attendance/late-arrivals" },
    ],
    relatedTables: ["attendance_records", "discipline_records"],
    requiresAuth: true,
  },
  "UC-UI-05": {
    code: "UC-UI-05",
    name: "Live Scanner Deteksi Kedisiplinan",
    route: "/scanner",
    componentPath: "src/app/scanner/page.tsx",
    actor: ["GURU"],
    description: "Inferensi stream kamera OpenCV menggunakan varian model YOLO + ONNX + OpenVINO serta verifikasi manual.",
    apiEndpoints: [
      { method: "POST", path: "/api/v1/scanner/detect" },
      { method: "POST", path: "/api/v1/attendance/record" },
    ],
    relatedTables: ["users", "attendance_records", "detection_logs", "discipline_records"],
    requiresAuth: true,
  },
  "UC-UI-06": {
    code: "UC-UI-06",
    name: "Histori & Laporan Kedisiplinan Siswa",
    route: "/reports",
    componentPath: "src/app/reports/page.tsx",
    actor: ["GURU"],
    description: "Tabel audit presensi, atribut tidak lengkap, bukti foto, serta metrik evaluasi model YOLO.",
    apiEndpoints: [
      { method: "GET", path: "/api/v1/reports/discipline" },
      { method: "GET", path: "/api/v1/reports/detection-logs" },
    ],
    relatedTables: ["attendance_records", "detection_logs", "discipline_records", "users"],
    requiresAuth: true,
  },
};

/**
 * Helper untuk mengambil daftar Use Case berdasarkan nama tabel database
 */
export function getUseCasesByTable(table: DatabaseTableName): UseCaseUIDefinition[] {
  return Object.values(USE_CASE_UI_REGISTRY).filter((uc) =>
    uc.relatedTables.includes(table)
  );
}

/**
 * Helper untuk mencocokkan pathname aktif dengan metadata Use Case UI
 */
export function getUseCaseByRoute(pathname: string): UseCaseUIDefinition | undefined {
  return Object.values(USE_CASE_UI_REGISTRY).find((uc) =>
    pathname.startsWith(uc.route)
  );
}