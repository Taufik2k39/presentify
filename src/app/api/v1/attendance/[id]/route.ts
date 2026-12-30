import { getCurrentUser } from '@/lib/auth';
import { db } from '@/prisma/db';

const statuses = ['HADIR', 'TERLAMBAT', 'IZIN', 'SAKIT', 'TANPA_KETERANGAN'] as const;

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ message: 'Belum terautentikasi' }, { status: 401 });
  }
  const { id } = await context.params;
  const record = await db.orm.public.AttendanceRecord
    .where({ id })
    .include('detectionLog')
    .include('disciplineRecord')
    .first();
  if (!record) {
    return Response.json({ message: 'Data presensi tidak ditemukan' }, { status: 404 });
  }
  return Response.json({ data: record });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ message: 'Belum terautentikasi' }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    const body = await request.json() as Record<string, unknown>;
    const update: {
      studentName?: string;
      className?: string | null;
      status?: typeof statuses[number];
      lateMinutes?: number;
    } = {};
    if (typeof body.studentName === 'string' && body.studentName.trim()) {
      update.studentName = body.studentName.trim();
    }
    if ('className' in body) {
      update.className = typeof body.className === 'string' ? body.className.trim() : null;
    }
    if (statuses.includes(body.status as typeof statuses[number])) {
      update.status = body.status as typeof statuses[number];
    }
    if (typeof body.lateMinutes === 'number' && body.lateMinutes >= 0) {
      update.lateMinutes = Math.floor(body.lateMinutes);
    }
    if (!Object.keys(update).length) {
      return Response.json({ message: 'Tidak ada perubahan yang valid' }, { status: 400 });
    }
    const record = await db.orm.public.AttendanceRecord.where({ id }).update(update);
    if (!record) {
      return Response.json({ message: 'Data presensi tidak ditemukan' }, { status: 404 });
    }
    return Response.json({ data: record });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json({ message: 'Body JSON tidak valid' }, { status: 400 });
    }
    console.error('Failed to update attendance record', error);
    return Response.json({ message: 'Gagal memperbarui data presensi' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ message: 'Belum terautentikasi' }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    const record = await db.orm.public.AttendanceRecord.where({ id }).delete();
    if (!record) {
      return Response.json({ message: 'Data presensi tidak ditemukan' }, { status: 404 });
    }
    return Response.json({ data: { id } });
  } catch (error) {
    console.error('Failed to delete attendance record', error);
    return Response.json({ message: 'Gagal menghapus data presensi' }, { status: 500 });
  }
}
