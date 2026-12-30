import { getCurrentUser } from '@/lib/auth';
import { db } from '@/prisma/db';
import { connection } from 'next/server';

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) {
      return Response.json({ message: 'Belum terautentikasi' }, { status: 401 });
    }

    const records = await db.orm.public.AttendanceRecord
      .include('disciplineRecord')
      .all();
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfTrend = new Date(startOfToday);
    startOfTrend.setDate(startOfTrend.getDate() - 4);
    const todayRecords = records.filter((record) => record.recordedAt >= startOfToday);
    const attendedToday = todayRecords.filter((record) =>
      record.status === 'HADIR' || record.status === 'TERLAMBAT',
    );
    const absentToday = todayRecords.filter((record) =>
      record.status === 'IZIN' ||
      record.status === 'SAKIT' ||
      record.status === 'TANPA_KETERANGAN',
    );
    const complete = attendedToday.filter(
      (record) => record.disciplineRecord?.complianceStatus === 'LENGKAP',
    ).length;
    const incomplete = attendedToday.length - complete;
    const trend = Array.from({ length: 5 }, (_, index) => {
      const date = new Date(startOfTrend);
      date.setDate(startOfTrend.getDate() + index);
      const next = new Date(date);
      next.setDate(date.getDate() + 1);
      return {
        date: date.toISOString(),
        day: date.toLocaleDateString('id-ID', { weekday: 'short' }),
        present: records.filter(
          (record) =>
            record.recordedAt >= date &&
            record.recordedAt < next &&
            (record.status === 'HADIR' || record.status === 'TERLAMBAT'),
        ).length,
      };
    });
    const lateArrivals = todayRecords
      .filter((record) => record.status === 'TERLAMBAT')
      .sort((a, b) => b.lateMinutes - a.lateMinutes)
      .slice(0, 6)
      .map((record) => ({
        id: record.id,
        name: record.studentName,
        className: record.className || '-',
        time: record.recordedAt.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        lateMinutes: record.lateMinutes,
      }));
    const absenceSummary = [
      'IZIN',
      'SAKIT',
      'TANPA_KETERANGAN',
    ].map((status) => ({
      label: status === 'TANPA_KETERANGAN' ? 'Tanpa Keterangan' :
        status[0] + status.slice(1).toLowerCase(),
      value: absentToday.filter((record) => record.status === status).length,
    }));

    return Response.json({
      data: {
        presentToday: attendedToday.length,
        completeToday: complete,
        incompleteToday: incomplete,
        complianceRate: attendedToday.length
          ? Number(((complete / attendedToday.length) * 100).toFixed(1))
          : 0,
        absentTotal: absentToday.length,
        absenceRate: todayRecords.length
          ? Number(((absentToday.length / todayRecords.length) * 100).toFixed(1))
          : 0,
        absenceSummary,
        attendanceTrend: trend,
        lateArrivals,
        lateTotal: todayRecords.filter((record) => record.status === 'TERLAMBAT').length,
      },
    });
  } catch (error) {
    console.error('Failed to build dashboard summary', error);
    return Response.json({ message: 'Gagal memuat ringkasan dashboard' }, { status: 500 });
  }
}
