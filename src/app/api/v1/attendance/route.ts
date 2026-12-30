import { randomUUID } from 'node:crypto';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/prisma/db';
import { connection } from 'next/server';

const statuses = ['HADIR', 'TERLAMBAT', 'IZIN', 'SAKIT', 'TANPA_KETERANGAN'] as const;

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) {
      return Response.json({ message: 'Belum terautentikasi' }, { status: 401 });
    }

    const records = await db.orm.public.AttendanceRecord
      .include('detectionLog')
      .include('disciplineRecord')
      .all();
    return Response.json({
      data: records.sort((a, b) => b.recordedAt.getTime() - a.recordedAt.getTime()),
    });
  } catch (error) {
    console.error('Failed to list attendance records', error);
    return Response.json({ message: 'Gagal memuat data presensi' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) {
      return Response.json({ message: 'Belum terautentikasi' }, { status: 401 });
    }

    const body = await request.json() as Record<string, unknown>;
    const studentName = typeof body.studentName === 'string' ? body.studentName.trim() : '';
    const className = typeof body.className === 'string' ? body.className.trim() : null;
    const status = statuses.includes(body.status as typeof statuses[number])
      ? body.status as typeof statuses[number]
      : 'HADIR';
    const lateMinutes = typeof body.lateMinutes === 'number' && body.lateMinutes >= 0
      ? Math.floor(body.lateMinutes)
      : 0;
    if (!studentName) {
      return Response.json({ message: 'Nama siswa wajib diisi' }, { status: 400 });
    }

    const attendanceId = randomUUID();
    const attributes = body.attributes as Record<string, unknown> | undefined;
    const metrics = body.metrics as Record<string, unknown> | undefined;
    const hasPeci = attributes?.hasPeci !== false;
    const hasHijab = attributes?.hasHijab !== false;
    const hasTopi = attributes?.hasTopi !== false;
    const hasDasi = attributes?.hasDasi !== false;
    const hasBadgeLogo = attributes?.hasBadgeLogo !== false;
    const missingAttributes = [
      !hasPeci && 'peci',
      !hasHijab && 'hijab',
      !hasTopi && 'topi',
      !hasDasi && 'dasi',
      !hasBadgeLogo && 'badge_logo',
    ].filter(Boolean);

    const result = await db.transaction(async (tx) => {
      const attendance = await tx.orm.public.AttendanceRecord.create({
        id: attendanceId,
        studentName,
        className,
        status,
        lateMinutes,
        recordedAt: new Date(),
        verifiedById: user.id,
      });
      const discipline = await tx.orm.public.DisciplineRecord.create({
        id: randomUUID(),
        attendanceId,
        inspectorId: user.id,
        complianceStatus: missingAttributes.length ? 'TIDAK_LENGKAP' : 'LENGKAP',
        missingAttributes: JSON.stringify(missingAttributes),
        hasPeci,
        hasHijab,
        hasTopi,
        hasDasi,
        hasBadgeLogo,
        isManuallyChecked: body.isManuallyChecked === true,
        notes: typeof body.notes === 'string' ? body.notes.trim() || null : null,
        createdAt: new Date(),
      });

      if (metrics) {
        await tx.orm.public.DetectionLog.create({
          id: randomUUID(),
          attendanceId,
          modelName: String(metrics.modelName || 'yolov8n-openvino'),
          accuracy: Number(metrics.accuracy) || 0,
          precision: Number(metrics.precision) || 0,
          recall: Number(metrics.recall) || 0,
          f1Score: Number(metrics.f1Score) || 0,
          map05: Number(metrics.map05) || 0,
          fps: Number(metrics.fps) || 0,
          parametersM: Number(metrics.parametersM) || 0,
          inferenceTimeMs: Number(metrics.inferenceTimeMs) || 0,
          memoryUsageMb: String(metrics.memoryUsageMb || '0 MB'),
          boundingBoxes: Array.isArray(body.detections) ? body.detections : null,
          evidencePhotoUrl: typeof body.evidencePhotoUrl === 'string'
            ? body.evidencePhotoUrl
            : null,
          createdAt: new Date(),
        });
      }

      return { ...attendance, disciplineRecord: discipline };
    });

    return Response.json({ data: result }, { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json({ message: 'Body JSON tidak valid' }, { status: 400 });
    }
    console.error('Failed to create attendance record', error);
    return Response.json({ message: 'Gagal menyimpan data presensi' }, { status: 500 });
  }
}
