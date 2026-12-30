// src/app/login/page.tsx - Halaman Login Pengguna
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (res.ok) {
      router.push('/dashboard');
      return;
    }
    const result = await res.json().catch(() => null);
    setError(result?.message ?? 'Email atau kata sandi salah');
  };
  return (
    <div id="UC-UI-01" className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg border-slate-200">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            Portal Presensi & Kedisiplinan
          </CardTitle>
          <CardDescription>
            Masukkan kredensial Anda untuk mengakses sistem AI
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Guru / Admin</Label>
              <Input
                id="email"
                type="email"
                placeholder="nama@sekolah.sch.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Kata Sandi</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full font-semibold mt-2">
              Masuk ke Sistem
            </Button>
            <Button type="button" variant="link" className="w-full font-semibold mt-2">
              Lupa Kata Sandi?
            </Button>
            {/* Link to registration page app/register/page.tsx*/}
            <Button type="button" variant="link" className="w-full font-semibold mt-2" onClick={() => router.push('/register')}>
              Daftar Akun Baru
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
// src/app/login/page.tsx - Halaman Login Pengguna
