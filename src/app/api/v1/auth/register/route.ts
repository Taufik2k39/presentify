import { randomUUID } from 'node:crypto';
import { hashPassword, publicUser, setSessionCookie } from '@/lib/auth';
import { db } from '@/prisma/db';

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: 'Body JSON tidak valid' }, { status: 400 });
  }

  const { name, email, password } = body as Record<string, unknown>;
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const normalizedName = typeof name === 'string' ? name.trim() : '';

  if (!normalizedName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return Response.json({ message: 'Nama dan email wajib diisi dengan benar' }, { status: 400 });
  }
  if (typeof password !== 'string' || password.length < 8) {
    return Response.json({ message: 'Kata sandi minimal 8 karakter' }, { status: 400 });
  }

  const existing = await db.orm.public.User.where({ email: normalizedEmail }).select('id').first();
  if (existing) {
    return Response.json({ message: 'Email sudah terdaftar' }, { status: 409 });
  }

  try {
    const user = await db.orm.public.User.create({
      id: randomUUID(),
      name: normalizedName,
      email: normalizedEmail,
      password: hashPassword(password),
      role: 'GURU',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await setSessionCookie(user.id);
    return Response.json({ data: publicUser(user) }, { status: 201 });
  } catch (error) {
    console.error('Failed to register user', error);
    return Response.json({ message: 'Gagal membuat akun' }, { status: 500 });
  }
}
