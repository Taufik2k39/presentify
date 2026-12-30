import { clearSessionCookie, getCurrentUser, publicUser } from '@/lib/auth';
import { db } from '@/prisma/db';
import { connection } from 'next/server';

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) {
      return Response.json({ message: 'Belum terautentikasi' }, { status: 401 });
    }

    return Response.json({ data: publicUser(user) });
  } catch (error) {
    console.error('Failed to load profile', error);
    return Response.json({ message: 'Gagal memuat profil' }, { status: 500 });
  }
}

export async function DELETE() {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) {
      return Response.json({ message: 'Belum terautentikasi' }, { status: 401 });
    }
    await db.orm.public.User.where({ id: user.id }).delete();
    await clearSessionCookie();
    return Response.json({ data: { id: user.id } });
  } catch (error) {
    console.error('Failed to delete profile', error);
    return Response.json(
      { message: 'Gagal menghapus akun. Hapus dahulu data presensi terkait.' },
      { status: 409 },
    );
  }
}
