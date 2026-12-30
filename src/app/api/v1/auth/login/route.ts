import { publicUser, setSessionCookie, verifyPassword } from '@/lib/auth';
import { db } from '@/prisma/db';

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: 'Body JSON tidak valid' }, { status: 400 });
  }

  const { email, password } = body as Record<string, unknown>;
  if (typeof email !== 'string' || typeof password !== 'string') {
    return Response.json({ message: 'Email dan kata sandi wajib diisi' }, { status: 400 });
  }

  try {
    const user = await db.orm.public.User.where({
      email: email.trim().toLowerCase(),
    }).first();
    if (!user || !verifyPassword(password, user.password)) {
      return Response.json({ message: 'Email atau kata sandi salah' }, { status: 401 });
    }

    await setSessionCookie(user.id);
    return Response.json({ data: publicUser(user) });
  } catch (error) {
    console.error('Failed to log in', error);
    return Response.json({ message: 'Gagal memproses login' }, { status: 500 });
  }
}
