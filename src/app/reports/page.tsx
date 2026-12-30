"use client";

import { useCallback, useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RefreshCw } from "lucide-react";

type Attendance = {
  id: string;
  recordedAt: string;
  studentName: string;
  disciplineRecord: {
    complianceStatus: string;
    missingAttributes: string;
  } | null;
  detectionLog: {
    modelName: string;
    accuracy: number;
    precision: number;
    recall: number;
    f1Score: number;
    map05: number;
    fps: number;
    parametersM: number;
    inferenceTimeMs: number;
    memoryUsageMb: string;
    evidencePhotoUrl: string | null;
  } | null;
};

export default function ReportsPage() {
  const [records, setRecords] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("Memuat...");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/v1/attendance", { cache: "no-store" });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(result?.message ?? "Gagal memuat laporan");
      }
      setRecords(result.data ?? []);
      setStatus(`200 OK - ${result.data?.length ?? 0} data dari SQL`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Tidak dapat terhubung ke server");
      setStatus("API / SQL tidak terhubung");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  return (
    <div id="UC-UI-06" className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-2xl font-bold tracking-tight">Histori &amp; Laporan Kedisiplinan Siswa</h3>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{status}</Badge>
          <Button variant="outline" size="icon" onClick={() => void load()} disabled={loading}>
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="border rounded-lg shadow-sm bg-white dark:bg-black overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>No</TableHead>
              <TableHead>Waktu</TableHead>
              <TableHead>Nama Siswa</TableHead>
              <TableHead>Status Kelengkapan</TableHead>
              <TableHead>Atribut Hilang</TableHead>
              <TableHead>Model YOLO</TableHead>
              <TableHead>Akurasi</TableHead>
              <TableHead>Presisi</TableHead>
              <TableHead>Recall</TableHead>
              <TableHead>F1-Score</TableHead>
              <TableHead>MAP@0.5</TableHead>
              <TableHead>FPS</TableHead>
              <TableHead>Parameter</TableHead>
              <TableHead>Inferensi (ms)</TableHead>
              <TableHead>Memori</TableHead>
              <TableHead>Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={16} className="py-8 text-center">Memuat data PostgreSQL...</TableCell>
              </TableRow>
            )}
            {!loading && records.length === 0 && (
              <TableRow>
                <TableCell colSpan={16} className="py-8 text-center">Belum ada data presensi.</TableCell>
              </TableRow>
            )}
            {records.map((record, index) => (
              <TableRow key={record.id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{new Date(record.recordedAt).toLocaleString("id-ID")}</TableCell>
                <TableCell>{record.studentName}</TableCell>
                <TableCell>{record.disciplineRecord?.complianceStatus ?? "-"}</TableCell>
                <TableCell>{record.disciplineRecord?.missingAttributes ?? "[]"}</TableCell>
                <TableCell>{record.detectionLog?.modelName ?? "-"}</TableCell>
                <TableCell>{record.detectionLog?.accuracy ?? "-"}</TableCell>
                <TableCell>{record.detectionLog?.precision ?? "-"}</TableCell>
                <TableCell>{record.detectionLog?.recall ?? "-"}</TableCell>
                <TableCell>{record.detectionLog?.f1Score ?? "-"}</TableCell>
                <TableCell>{record.detectionLog?.map05 ?? "-"}</TableCell>
                <TableCell>{record.detectionLog?.fps ?? "-"}</TableCell>
                <TableCell>{record.detectionLog?.parametersM ?? "-"}</TableCell>
                <TableCell>{record.detectionLog?.inferenceTimeMs ?? "-"}</TableCell>
                <TableCell>{record.detectionLog?.memoryUsageMb ?? "-"}</TableCell>
                <TableCell>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    disabled={!record.detectionLog?.evidencePhotoUrl}
                  >
                    <a
                      href={record.detectionLog?.evidencePhotoUrl ?? "#"}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Lihat Foto Bukti
                    </a>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
