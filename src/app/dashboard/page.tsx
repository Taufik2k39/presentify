'use client';

import { useCallback, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { ArrowDownRight, Clock3, RefreshCw, UserCheck, UserX } from 'lucide-react';

type DashboardData = {
  presentToday: number;
  completeToday: number;
  incompleteToday: number;
  complianceRate: number;
  absentTotal: number;
  absenceRate: number;
  absenceSummary: Array<{ label: string; value: number }>;
  attendanceTrend: Array<{ date: string; day: string; present: number }>;
  lateArrivals: Array<{
    id: string;
    name: string;
    className: string;
    time: string;
    lateMinutes: number;
  }>;
  lateTotal: number;
};

const emptyData: DashboardData = {
  presentToday: 0,
  completeToday: 0,
  incompleteToday: 0,
  complianceRate: 0,
  absentTotal: 0,
  absenceRate: 0,
  absenceSummary: [
    { label: 'Izin', value: 0 },
    { label: 'Sakit', value: 0 },
    { label: 'Tanpa Keterangan', value: 0 },
  ],
  attendanceTrend: [],
  lateArrivals: [],
  lateTotal: 0,
};

export default function DashboardPage() {
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('Memuat...');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/v1/dashboard', { cache: 'no-store' });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(result?.message ?? 'Gagal memuat dashboard');
      }
      setData(result.data);
      setStatus('200 OK - SQL terhubung');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'API tidak terhubung');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadDashboard(), 0);
    return () => window.clearTimeout(timer);
  }, [loadDashboard]);

  const maximumTrend = Math.max(1, ...data.attendanceTrend.map((item) => item.present));
  const attendancePoints = data.attendanceTrend
    .map((item, index) => {
      const x = data.attendanceTrend.length === 1
        ? 248
        : 24 + index * (448 / (data.attendanceTrend.length - 1));
      const y = 164 - (item.present / maximumTrend) * 128;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div id="UC-UI-04" className="container mx-auto space-y-6 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Dashboard Metrik Kedisiplinan
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Ringkasan langsung dari tabel PostgreSQL.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{status}</Badge>
          <Button variant="outline" size="icon" onClick={() => void loadDashboard()} disabled={loading}>
            <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <SummaryCard title="Total Hadir Hari Ini" value={`${data.presentToday} Siswa`} color="blue" />
        <SummaryCard title="Atribut Lengkap" value={`${data.completeToday} Siswa`} color="emerald" />
        <SummaryCard title="Atribut Tidak Lengkap" value={`${data.incompleteToday} Siswa`} color="rose" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="shadow-sm lg:col-span-2">
          <CardHeader>
            <CardTitle>Tren Kehadiran</CardTitle>
            <p className="text-sm text-slate-500">Jumlah siswa hadir selama 5 hari terakhir</p>
          </CardHeader>
          <CardContent>
            <div className="relative h-56 w-full">
              <svg viewBox="0 0 496 200" className="h-full w-full overflow-visible" role="img">
                {[36, 100, 164].map((y) => (
                  <line key={y} x1="24" x2="472" y1={y} y2={y} stroke="currentColor"
                    className="text-slate-200 dark:text-slate-700" strokeDasharray="4 4" />
                ))}
                {attendancePoints && (
                  <>
                    <polyline points={attendancePoints} fill="none" stroke="#3b82f6"
                      strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    {data.attendanceTrend.map((item, index) => {
                      const x = data.attendanceTrend.length === 1
                        ? 248
                        : 24 + index * (448 / (data.attendanceTrend.length - 1));
                      const y = 164 - (item.present / maximumTrend) * 128;
                      return (
                        <g key={item.date}>
                          <circle cx={x} cy={y} r="5" fill="white" stroke="#3b82f6" strokeWidth="3" />
                          <text x={x} y="196" textAnchor="middle" className="fill-slate-500 text-xs">{item.day}</text>
                          <text x={x} y={y - 12} textAnchor="middle"
                            className="fill-slate-700 text-xs font-semibold dark:fill-slate-200">
                            {item.present}
                          </text>
                        </g>
                      );
                    })}
                  </>
                )}
              </svg>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Ringkasan Absensi</CardTitle>
            <p className="text-sm text-slate-500">{data.absentTotal} siswa tidak hadir hari ini</p>
          </CardHeader>
          <CardContent className="space-y-5">
            {data.absenceSummary.map((item, index) => (
              <div key={item.label} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{item.label}</span>
                  <span className="text-slate-500">{item.value} siswa</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className={['bg-amber-500', 'bg-blue-500', 'bg-rose-500'][index]}
                    style={{ width: `${data.absentTotal ? item.value / data.absentTotal * 100 : 0}%`, height: '100%' }} />
                </div>
              </div>
            ))}
            <div className="flex justify-between rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
              <span className="flex items-center gap-2 text-sm"><UserX className="size-4" /> Tingkat ketidakhadiran</span>
              <span className="font-semibold">{data.absenceRate}%</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Kepatuhan Atribut</CardTitle>
            <p className="text-sm text-slate-500">Hasil pemeriksaan hari ini</p>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <span className="text-4xl font-bold text-emerald-600">{data.complianceRate}%</span>
              <p className="mt-1 text-sm text-slate-500">Siswa dengan atribut lengkap</p>
            </div>
            <Progress value={data.complianceRate} className="h-2 bg-emerald-100 [&>div]:bg-emerald-500" />
            <div className="grid grid-cols-2 gap-3">
              <Metric label="Lengkap" value={data.completeToday} icon="complete" />
              <Metric label="Tidak lengkap" value={data.incompleteToday} icon="incomplete" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle>Kedatangan Terlambat</CardTitle>
              <p className="text-sm text-slate-500">Siswa yang tercatat terlambat hari ini</p>
            </div>
            <Badge variant="secondary" className="gap-1.5"><Clock3 className="size-3.5" />{data.lateTotal} siswa</Badge>
          </CardHeader>
          <CardContent>
            {data.lateArrivals.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">Belum ada data keterlambatan hari ini.</p>
            ) : data.lateArrivals.map((student) => (
              <div key={student.id} className="grid grid-cols-[1.5fr_1fr_auto] items-center gap-4 border-b py-3">
                <p className="font-medium">{student.name}</p>
                <span className="text-sm text-slate-500">{student.className}</span>
                <div className="text-right">
                  <p className="font-semibold">{student.time}</p>
                  <p className="flex items-center justify-end gap-1 text-xs text-rose-500">
                    <ArrowDownRight className="size-3" />{student.lateMinutes} menit
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function SummaryCard({ title, value, color }: {
  title: string;
  value: string;
  color: 'blue' | 'emerald' | 'rose';
}) {
  const colors = {
    blue: 'border-l-blue-500 text-blue-600',
    emerald: 'border-l-emerald-500 text-emerald-600',
    rose: 'border-l-rose-500 text-rose-600',
  };
  return (
    <Card className={`border-l-4 shadow-sm ${colors[color].split(' ')[0]}`}>
      <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-slate-500">{title}</CardTitle></CardHeader>
      <CardContent><div className={`text-3xl font-bold ${colors[color].split(' ')[1]}`}>{value}</div></CardContent>
    </Card>
  );
}

function Metric({ label, value, icon }: { label: string; value: number; icon: 'complete' | 'incomplete' }) {
  return (
    <div className="rounded-lg border p-3">
      {icon === 'complete'
        ? <UserCheck className="mb-2 size-4 text-emerald-600" />
        : <UserX className="mb-2 size-4 text-rose-500" />}
      <p className="text-xl font-bold">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
